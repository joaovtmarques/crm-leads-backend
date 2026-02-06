/* eslint-disable @typescript-eslint/no-explicit-any */
import request from "supertest";
import crypto from "node:crypto";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(20000);

describe("GET /leads", () => {
  const app = createTestApp();

  const userId = `u_${crypto.randomUUID()}`;

  beforeAll(async () => {
    await prisma.user.create({
      data: {
        id: userId,
        email: `${userId}@test.com`,
        password: "hash",
        name: "Consultor",
        phone: "11999990000",
        role: "CONSULTANT",
        active: true,
        credits: 0,
        consultant: { create: {} },
      },
    });
  });

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: { vehiclePlate: { contains: "E2E" } },
    });

    await prisma.consultantProfile.deleteMany({ where: { userId } });
    await prisma.user.deleteMany({ where: { id: userId } });
  });

  it("should list only AVAILABLE leads by default", async () => {
    await prisma.lead.createMany({
      data: [
        {
          name: "Lead A",
          phone: "11911110000",
          vehiclePlate: "E2E-AV-1",
          vehicleType: "CARRO",
          city: "São Paulo",
          state: "SP",
          status: "NEW",
          urgent: false,
          availability: "AVAILABLE",
          progress: "NEW",
          commissioned: false,
        } as any,
        {
          name: "Lead B",
          phone: "11911110001",
          vehiclePlate: "E2E-CONS-1",
          vehicleType: "MOTO",
          city: "São Paulo",
          state: "SP",
          status: "NEW",
          urgent: false,
          availability: "CONSUMED",
          progress: "NEW",
          commissioned: false,
        } as any,
      ],
    });

    const token = generateTestToken({ sub: userId, role: "CONSULTANT" });

    const res = await request(app)
      .get("/leads")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(
      res.body.leads.every((l: any) => l.availability === "AVAILABLE")
    ).toBe(true);
  });

  it("should filter by availability when provided", async () => {
    const token = generateTestToken({ sub: userId, role: "CONSULTANT" });

    const res = await request(app)
      .get("/leads?availability=CONSUMED")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(
      res.body.leads.every((l: any) => l.availability === "CONSUMED")
    ).toBe(true);
  });

  it("should return 403 for AFFILIATE", async () => {
    const token = generateTestToken({ sub: userId, role: "AFFILIATE" });

    const res = await request(app)
      .get("/leads")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});
