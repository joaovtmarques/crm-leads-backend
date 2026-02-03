/* eslint-disable @typescript-eslint/no-require-imports */

import crypto from "node:crypto";
import request from "supertest";
import { Prisma } from "@prisma/client";
import { prisma } from "@/infra/prisma/prismaClient";

const mpPaymentGetMock = jest.fn();

jest.mock("mercadopago", () => {
  return {
    __esModule: true,
    MercadoPagoConfig: jest.fn().mockImplementation(() => ({})),
    Preference: jest.fn().mockImplementation(() => ({
      create: jest.fn(),
    })),
    Payment: jest.fn().mockImplementation(() => ({
      get: mpPaymentGetMock,
    })),
  };
});

// Import do app DEPOIS do mock (mas fora do teste, pra não duplicar runtime)
const { createTestApp } = require("./testApp");
const app = createTestApp();

describe("POST /webhooks/mercadopago", () => {
  let userId: string;
  let packageId: string;
  let paymentId: string;
  let externalRef: string;

  beforeEach(async () => {
    userId = `u_${crypto.randomUUID()}`;
    packageId = `pkg_${crypto.randomUUID()}`;
    paymentId = `pay_${crypto.randomUUID()}`;
    externalRef = `ext_${crypto.randomUUID()}`;

    mpPaymentGetMock.mockReset();

    // limpa SOMENTE o que for do teste (por ids)
    await prisma.purchase.deleteMany({
      where: { userId, packageId },
    });

    await prisma.payment.deleteMany({
      where: { externalReference: externalRef },
    });

    await prisma.package.deleteMany({
      where: { id: packageId },
    });

    await prisma.user.deleteMany({
      where: { id: userId },
    });
  });

  afterEach(async () => {
    // cleanup defensivo
    await prisma.purchase.deleteMany({
      where: { userId, packageId },
    });

    await prisma.payment.deleteMany({
      where: { externalReference: externalRef },
    });

    await prisma.package.deleteMany({
      where: { id: packageId },
    });

    await prisma.user.deleteMany({
      where: { id: userId },
    });
  });

  it("should apply credits and create purchase when payment is approved", async () => {
    await prisma.user.create({
      data: {
        id: userId,
        email: `${userId}@test.com`,
        password: "hash",
        name: "Test User",
        phone: "1234567890",
        role: "CONSULTANT",
        active: true,
        credits: 0,
      },
    });

    await prisma.package.create({
      data: {
        id: packageId,
        name: `Basic-${packageId}`,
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
        id: paymentId,
        userId,
        packageId,
        provider: "MERCADOPAGO",
        status: "PENDING",
        externalReference: externalRef,
        amountCents: 1000,
        providerPaymentId: null,
      },
    });

    mpPaymentGetMock.mockResolvedValue({
      id: "mp_pay_123",
      status: "approved",
      external_reference: externalRef,
    });

    const res = await request(app)
      .post("/webhooks/mercadopago")
      .send({
        type: "payment",
        data: { id: "mp_pay_123" },
      });

    expect([200, 204]).toContain(res.status);

    expect(mpPaymentGetMock).toHaveBeenCalledTimes(1);
    expect(mpPaymentGetMock).toHaveBeenCalledWith({ id: "mp_pay_123" });

    const purchases = await prisma.purchase.findMany({
      where: { userId, packageId },
    });

    expect(purchases.length).toBe(1);
    expect(purchases[0].remaining).toBe(10);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    expect(user?.credits).toBe(10);

    const payment = await prisma.payment.findUnique({
      where: { externalReference: externalRef },
    });

    expect(payment).not.toBeNull();
    expect(payment!.status).toBe("APPROVED");
    expect(payment!.providerPaymentId).toBe("mp_pay_123");
  });
});
