import request from "supertest";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp } from "@/infra/http/__tests__/testApp";

describe("GET /me/dashboard (e2e)", () => {
  const app = createTestApp();

  const email = `consultant_dashboard_${Date.now()}@test.com`;
  const password = "123456";

  afterAll(async () => {
    // cleanup básico pra não sujar o banco de testes
    await prisma.refreshToken.deleteMany({
      where: { user: { email } },
    });

    await prisma.consultantProfile.deleteMany({
      where: { user: { email } },
    });

    await prisma.user.deleteMany({
      where: { email },
    });
  });

  it("should return dashboard aggregate for consultant", async () => {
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

    expect(loginRes.status).toBe(200);
    expect(loginRes.body?.accessToken).toBeTruthy();

    const token = loginRes.body.accessToken as string;

    const res = await request(app)
      .get("/me/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);

    expect(res.body).toHaveProperty("credits");
    expect(res.body).toHaveProperty("leadRequests");
    expect(res.body).toHaveProperty("appointments");

    expect(res.body.leadRequests).toHaveProperty("requested");
    expect(res.body.leadRequests).toHaveProperty("approved");

    expect(res.body.appointments).toHaveProperty("total");
    expect(res.body.appointments).toHaveProperty("byProgress");
    expect(res.body.appointments).toHaveProperty("conversionRate");
  });

  it("should deny access for non-consultant", async () => {
    const otherEmail = `admin_dashboard_${Date.now()}@test.com`;
    const otherPassword = "123456";

    await request(app).post("/users").send({
      name: "Admin Dashboard",
      email: otherEmail,
      password: otherPassword,
      phone: "11999999999",
      cpf: "00000000000",
      role: "ADMIN",
    });

    const loginRes = await request(app).post("/auth/login").send({
      email: otherEmail,
      password: otherPassword,
    });

    const token = loginRes.body.accessToken as string;

    const res = await request(app)
      .get("/me/dashboard")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body?.message).toBe(
      "Apenas consultores podem acessar o painel do cliente."
    );

    await prisma.refreshToken.deleteMany({
      where: { user: { email: otherEmail } },
    });

    await prisma.user.deleteMany({ where: { email: otherEmail } });
  });
});
