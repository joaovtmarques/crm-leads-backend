import request from "supertest";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp } from "@/infra/http/__tests__/testApp";

describe("Admin - Consultants (e2e)", () => {
  const app = createTestApp();

  const adminEmail = `admin_consultants_${Date.now()}@test.com`;
  const adminPassword = "123456";

  const consultantEmail = `consultant_list_${Date.now()}@test.com`;
  const consultantPassword = "123456";

  let adminToken = "";
  let consultantId = "";

  afterAll(async () => {
    // cleanup consultant
    if (consultantEmail) {
      await prisma.refreshToken.deleteMany({
        where: { user: { email: consultantEmail } },
      });

      await prisma.consultantProfile.deleteMany({
        where: { user: { email: consultantEmail } },
      });

      await prisma.user.deleteMany({
        where: { email: consultantEmail },
      });
    }

    // cleanup admin
    if (adminEmail) {
      await prisma.refreshToken.deleteMany({
        where: { user: { email: adminEmail } },
      });

      await prisma.user.deleteMany({
        where: { email: adminEmail },
      });
    }
  });

  it("should list consultants when admin requests GET /users?role=CONSULTANT", async () => {
    // create admin
    await request(app).post("/users").send({
      name: "Admin",
      email: adminEmail,
      password: adminPassword,
      phone: "11999999999",
      cpf: "00000000000",
      role: "ADMIN",
    });

    // login admin
    const adminLogin = await request(app).post("/auth/login").send({
      email: adminEmail,
      password: adminPassword,
    });

    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body?.accessToken).toBeTruthy();

    adminToken = adminLogin.body.accessToken as string;

    // create consultant
    await request(app).post("/users").send({
      name: "Consultant One",
      email: consultantEmail,
      password: consultantPassword,
      phone: "11988887777",
      cpf: "00000000000",
      role: "CONSULTANT",
    });

    const createdConsultant = await prisma.user.findUnique({
      where: { email: consultantEmail },
      select: { id: true },
    });

    expect(createdConsultant?.id).toBeTruthy();
    consultantId = createdConsultant!.id;

    // list consultants
    const res = await request(app)
      .get("/users?role=CONSULTANT&page=1&pageSize=50")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);

    expect(res.body).toHaveProperty("items");
    expect(Array.isArray(res.body.items)).toBe(true);

    const found = res.body.items.find((u: any) => u.id === consultantId);
    expect(found).toBeTruthy();
    expect(found.role).toBe("CONSULTANT");
    expect(found.email).toBe(consultantEmail);
  });

  it("should allow admin to deactivate and activate a consultant via PATCH /users/:id/status", async () => {
    // deactivate
    const deactivateRes = await request(app)
      .patch(`/users/${consultantId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ active: false });

    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body?.id).toBe(consultantId);
    expect(deactivateRes.body?.active).toBe(false);

    const dbAfterDeactivate = await prisma.user.findUnique({
      where: { id: consultantId },
      select: { active: true },
    });
    expect(dbAfterDeactivate?.active).toBe(false);

    // activate
    const activateRes = await request(app)
      .patch(`/users/${consultantId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ active: true });

    expect(activateRes.status).toBe(200);
    expect(activateRes.body?.id).toBe(consultantId);
    expect(activateRes.body?.active).toBe(true);

    const dbAfterActivate = await prisma.user.findUnique({
      where: { id: consultantId },
      select: { active: true },
    });
    expect(dbAfterActivate?.active).toBe(true);
  });

  it("should deny listing users when requester is not admin", async () => {
    const nonAdminEmail = `consultant_nonadmin_${Date.now()}@test.com`;
    const nonAdminPassword = "123456";

    await request(app).post("/users").send({
      name: "Non Admin Consultant",
      email: nonAdminEmail,
      password: nonAdminPassword,
      phone: "11977776666",
      cpf: "00000000000",
      role: "CONSULTANT",
    });

    const login = await request(app).post("/auth/login").send({
      email: nonAdminEmail,
      password: nonAdminPassword,
    });

    const token = login.body.accessToken as string;

    const res = await request(app)
      .get("/users?role=CONSULTANT")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body?.message).toBe(
      "Apenas administradores podem realizar esta ação."
    );

    await prisma.refreshToken.deleteMany({
      where: { user: { email: nonAdminEmail } },
    });

    await prisma.consultantProfile.deleteMany({
      where: { user: { email: nonAdminEmail } },
    });

    await prisma.user.deleteMany({
      where: { email: nonAdminEmail },
    });
  });

  it("should return 400 when active is missing or not boolean", async () => {
    const res = await request(app)
      .patch(`/users/${consultantId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({});

    expect(res.status).toBe(400);
    expect(res.body?.message).toBe("Campo 'active' é obrigatório.");
  });
});
