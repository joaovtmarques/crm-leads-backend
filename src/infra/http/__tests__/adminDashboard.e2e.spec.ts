import request from "supertest";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp } from "@/infra/http/__tests__/testApp";

describe("GET /admin/dashboard (e2e)", () => {
  const app = createTestApp();

  const adminEmail = `admin_dashboard_${Date.now()}@test.com`;
  const adminPassword = "123456";

  afterAll(async () => {
    await prisma.refreshToken.deleteMany({
      where: { user: { email: adminEmail } },
    });

    await prisma.user.deleteMany({ where: { email: adminEmail } });
  });

  it("should return admin dashboard counts for admin", async () => {
    await request(app).post("/users").send({
      name: "Admin Dashboard",
      email: adminEmail,
      password: adminPassword,
      phone: "11999999999",
      cpf: "00000000000",
      role: "ADMIN",
    });

    const loginRes = await request(app).post("/auth/login").send({
      email: adminEmail,
      password: adminPassword,
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body?.accessToken).toBeTruthy();

    const token = loginRes.body.accessToken as string;

    const res = await request(app)
      .get("/admin/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);

    expect(res.body).toHaveProperty("users");
    expect(res.body).toHaveProperty("leads");
    expect(res.body).toHaveProperty("leadRequests");
    expect(res.body).toHaveProperty("payments");
    expect(res.body).toHaveProperty("packages");

    // valida números
    expect(typeof res.body.users.total).toBe("number");
    expect(typeof res.body.leads.total).toBe("number");
    expect(typeof res.body.leadRequests.total).toBe("number");
    expect(typeof res.body.payments.total).toBe("number");
    expect(typeof res.body.packages.total).toBe("number");
  });

  it("should deny access for non-admin", async () => {
    const email = `consultant_admin_dashboard_${Date.now()}@test.com`;
    const password = "123456";

    await request(app).post("/users").send({
      name: "Consultant Dashboard",
      email,
      password,
      phone: "11999999999",
      cpf: "00000000000",
      role: "CONSULTANT",
    });

    const loginRes = await request(app).post("/auth/login").send({
      email,
      password,
    });

    const token = loginRes.body.accessToken as string;

    const res = await request(app)
      .get("/admin/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body?.message).toBe(
      "Apenas administradores podem acessar o painel administrativo."
    );

    await prisma.refreshToken.deleteMany({
      where: { user: { email } },
    });

    await prisma.consultantProfile.deleteMany({
      where: { user: { email } },
    });

    await prisma.user.deleteMany({ where: { email } });
  });
});
