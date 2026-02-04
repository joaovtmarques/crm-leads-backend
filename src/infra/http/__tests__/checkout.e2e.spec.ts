import request from "supertest";
import { Prisma } from "@prisma/client";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.mock("@/infra/mercadopago/MercadoPagoGateway", () => {
  return {
    MercadoPagoGateway: jest.fn().mockImplementation(() => ({
      createCheckout: jest.fn().mockResolvedValue({
        preferenceId: "pref_test_123",
        initPoint: "https://mercadopago.test/checkout/abc",
      }),
      getPayment: jest.fn(),
    })),
  };
});

describe("POST /packages/:id/checkout", () => {
  beforeEach(async () => {
    await prisma.payment.deleteMany({});
  });

  it("should require authentication", async () => {
    const app = createTestApp();

    const res = await request(app).post("/packages/pkg_test/checkout").send({});

    expect(res.status).toBe(401);
  });

  it("should return 404 when package does not exist", async () => {
    const app = createTestApp();
    const token = generateTestToken({ sub: "u1", role: "CONSULTANT" });

    await prisma.user.upsert({
      where: { id: "u1" },
      update: {
        email: "user@test.com",
        password: "hash",
        name: "Test User",
        phone: "1234567890",
        role: "CONSULTANT",
        active: true,
        credits: 0,
      },
      create: {
        id: "u1",
        email: "user@test.com",
        password: "hash",
        name: "Test User",
        phone: "1234567890",
        role: "CONSULTANT",
        active: true,
        credits: 0,
      },
    });

    const res = await request(app)
      .post("/packages/pkg_not_found/checkout")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(404);
  });

  it("should return checkoutUrl and create payment record", async () => {
    const app = createTestApp();
    const token = generateTestToken({ sub: "u1", role: "CONSULTANT" });

    await prisma.user.upsert({
      where: { id: "u1" },
      update: {
        email: "user@test.com",
        password: "hash",
        name: "Test User",
        phone: "1234567890",
        role: "CONSULTANT",
        active: true,
        credits: 0,
      },
      create: {
        id: "u1",
        email: "user@test.com",
        password: "hash",
        name: "Test User",
        phone: "1234567890",
        role: "CONSULTANT",
        active: true,
        credits: 0,
      },
    });

    await prisma.package.upsert({
      where: { id: "pkg1" },
      update: {
        name: "Basic",
        leads: 10,
        bonus: 0,
        totalLeads: 10,
        price: new Prisma.Decimal("10.00"),
        order: 1,
        active: true,
      },
      create: {
        id: "pkg1",
        name: "Basic",
        leads: 10,
        bonus: 0,
        totalLeads: 10,
        price: new Prisma.Decimal("10.00"),
        order: 1,
        active: true,
      },
    });

    const res = await request(app)
      .post("/packages/pkg1/checkout")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.checkoutUrl).toContain("mercadopago.test");

    const payments = await prisma.payment.findMany({
      where: { userId: "u1" },
      orderBy: { createdAt: "desc" },
    });

    expect(payments.length).toBeGreaterThanOrEqual(1);

    const payment = payments.find(
      (p) => p.provider === "MERCADOPAGO" && p.amountCents === 1000
    );

    expect(payment).toBeDefined();

    expect(payments[0].amountCents).toBe(1000);
    expect(payments[0].externalReference).toBeDefined();
    expect(payments[0].provider).toBe("MERCADOPAGO");
  });
});
