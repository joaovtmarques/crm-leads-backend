/* eslint-disable @typescript-eslint/no-explicit-any */
import request from "supertest";
import crypto from "node:crypto";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(30000);

describe("E2E GET /leads/me", () => {
  const app = createTestApp();

  const consultantId = `consult_${crypto.randomUUID()}`;
  const token = generateTestToken({ sub: consultantId, role: "CONSULTANT" });

  beforeAll(async () => {
    await prisma.user.create({
      data: {
        id: consultantId,
        email: `${consultantId}@test.com`,
        password: "hash",
        name: "Consultor",
        phone: "11999990001",
        role: "CONSULTANT",
        active: true,
        credits: 0,
        consultant: { create: {} },
      },
    });

    await prisma.lead.createMany({
      data: [
        {
          name: "Lead A",
          phone: "11911110000",
          vehiclePlate: `E2E-ME-${crypto.randomUUID()}`,
          vehicleType: "CARRO",
          city: "São Paulo",
          state: "SP",
          urgent: false,
          status: "NEW",
          availability: "CONSUMED",
          progress: "NEW",
          consumedById: consultantId,
          commissioned: false,
        } as any,
        {
          name: "Lead B",
          phone: "11911110001",
          vehiclePlate: `E2E-ME-${crypto.randomUUID()}`,
          vehicleType: "MOTO",
          city: "São Paulo",
          state: "SP",
          urgent: false,
          status: "NEW",
          availability: "CONSUMED",
          progress: "NEW",
          consumedById: consultantId,
          commissioned: false,
        } as any,
      ],
    });
  });

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: {
        consumedById: consultantId,
        vehiclePlate: { contains: "E2E-ME-" },
      },
    });

    await prisma.consultantProfile.deleteMany({
      where: { userId: consultantId },
    });
    await prisma.user.deleteMany({ where: { id: consultantId } });
  });

  it("should return consumed leads for logged consultant", async () => {
    const res = await request(app)
      .get("/leads/me")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.leads.length).toBeGreaterThanOrEqual(2);
    expect(res.body.total).toBeGreaterThanOrEqual(2);

    const plates = res.body.leads.map((l: any) => l.vehiclePlate);
    expect(plates.some((p: string) => p.includes("E2E-ME-"))).toBe(true);
  });
});
