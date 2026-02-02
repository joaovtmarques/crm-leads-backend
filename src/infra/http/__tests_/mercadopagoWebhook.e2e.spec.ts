import request from "supertest";
import { Prisma } from "@prisma/client";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp } from "./testApp";

const getPaymentMock = jest.fn();

jest.mock("@/infra/mercadopago/MercadoPagoGateway", () => {
  return {
    MercadoPagoGateway: jest.fn().mockImplementation(() => ({
      createCheckout: jest.fn(),
      getPayment: getPaymentMock,
    })),
  };
});

describe("POST /webhooks/mercadopago", () => {
  beforeEach(async () => {
    // garante que o app/router vai ser recarregado com o mock acima
    jest.resetModules();

    await prisma.purchase.deleteMany({});
    await prisma.payment.deleteMany({});

    getPaymentMock.mockReset();
  });

  it("should apply credits and create purchase when payment is approved", async () => {
    const app = createTestApp();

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

    await prisma.payment.create({
      data: {
        id: "pay1",
        userId: "u1",
        packageId: "pkg1",
        provider: "MERCADOPAGO",
        status: "PENDING",
        externalReference: "ext_ref_123",
        amountCents: 1000,
        providerPaymentId: null,
      },
    });

    getPaymentMock.mockResolvedValue({
      id: "mp_pay_123",
      status: "approved",
      externalReference: "ext_ref_123",
    });

    const res = await request(app)
      .post("/webhooks/mercadopago")
      .send({
        type: "payment",
        data: { id: "mp_pay_123" },
      });

    expect([200, 204]).toContain(res.status);

    const purchases = await prisma.purchase.findMany({
      where: { userId: "u1", packageId: "pkg1" },
    });

    expect(purchases.length).toBe(1);
    expect(purchases[0].remaining).toBe(10);

    const user = await prisma.user.findUnique({ where: { id: "u1" } });
    expect(user?.credits).toBe(10);

    const payment = await prisma.payment.findUnique({ where: { id: "pay1" } });
    expect(payment?.status).toBe("APPROVED");
  });
});
