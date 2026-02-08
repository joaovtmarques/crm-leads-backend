/* eslint-disable @typescript-eslint/no-explicit-any */
import request from "supertest";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp } from "@/infra/http/__tests__/testApp";

describe("GET /me/purchases (e2e)", () => {
  const app = createTestApp();

  const email = `consultant_purchases_${Date.now()}@test.com`;
  const password = "123456";

  let userId = "";
  let packageId = "";
  let purchaseId = "";

  afterAll(async () => {
    if (purchaseId) {
      await prisma.purchase.deleteMany({ where: { id: purchaseId } });
    }
    if (packageId) {
      await prisma.package.deleteMany({ where: { id: packageId } });
    }

    await prisma.refreshToken.deleteMany({
      where: { user: { email } },
    });

    await prisma.consultantProfile.deleteMany({
      where: { user: { email } },
    });

    await prisma.user.deleteMany({ where: { email } });
  });

  it("should return purchases history for consultant", async () => {
    await request(app).post("/users").send({
      name: "Consultant Purchases",
      email,
      password,
      phone: "11999999999",
      cpf: "00000000000",
      role: "CONSULTANT",
    });

    const createdUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    expect(createdUser?.id).toBeTruthy();
    userId = createdUser!.id;

    // cria um package (pra não depender do seed)
    const pkg = await prisma.package.create({
      data: {
        name: "Test Package",
        totalLeads: 10,
        leads: 10,
        bonus: 0,
        order: 1,
        price: "19.90",
        active: true,
      } as any,
      select: { id: true },
    });

    packageId = pkg.id;

    const purchase = await prisma.purchase.create({
      data: {
        userId,
        packageId,
        remaining: 4,
        type: "PAID",
      } as any,
      select: { id: true },
    });

    purchaseId = purchase.id;

    const loginRes = await request(app).post("/auth/login").send({
      email,
      password,
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body?.accessToken).toBeTruthy();

    const token = loginRes.body.accessToken as string;

    const res = await request(app)
      .get("/me/purchases?page=1&pageSize=10")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);

    expect(res.body).toHaveProperty("items");
    expect(Array.isArray(res.body.items)).toBe(true);

    const item = res.body.items[0];
    expect(item).toHaveProperty("id");
    expect(item).toHaveProperty("type");
    expect(item).toHaveProperty("purchasedAt");
    expect(item).toHaveProperty("remainingLeads");
    expect(item).toHaveProperty("usedLeads");
    expect(item).toHaveProperty("package");
    expect(item.package).toHaveProperty("name");
    expect(item.package).toHaveProperty("totalLeads");

    // totalLeads (10) - remaining (4) = used (6)
    expect(item.remainingLeads).toBe(4);
    expect(item.usedLeads).toBe(6);

    expect(res.body).toHaveProperty("summary");
    expect(res.body.summary.totalPurchasedLeads).toBeGreaterThan(0);
  });

  it("should deny access for non-consultant", async () => {
    const otherEmail = `admin_purchases_${Date.now()}@test.com`;
    const otherPassword = "123456";

    await request(app).post("/users").send({
      name: "Admin Purchases",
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
      .get("/me/purchases")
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
