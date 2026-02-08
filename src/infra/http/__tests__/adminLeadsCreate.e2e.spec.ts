import request from "supertest";
import crypto from "node:crypto";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(20000);

describe("POST /leads (admin)", () => {
  const app = createTestApp();

  const adminId = `admin_${crypto.randomUUID()}`;

  afterAll(async () => {
    await prisma.lead.deleteMany({
      where: { vehiclePlate: { contains: "E2E-NEW" } },
    });

    await prisma.user.deleteMany({ where: { id: adminId } });
  });

  it("should allow admin to create a lead", async () => {
    await prisma.user.create({
      data: {
        id: adminId,
        email: `${adminId}@test.com`,
        password: "hash",
        name: "Admin",
        phone: "11999990000",
        role: "ADMIN",
        active: true,
        credits: 0,
      },
    });

    const token = generateTestToken({ sub: adminId, role: "ADMIN" });

    const res = await request(app)
      .post("/leads")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Lead E2E",
        email: "e2e@test.com",
        phone: "11911112222",
        vehiclePlate: "E2E-NEW-1",
        vehicleBrand: "VW",
        vehicleModel: "Gol",
        vehicleYear: 2018,
        vehicleType: "CARRO",
        city: "São Paulo",
        state: "SP",
        notes: "Lead criado no e2e",
        urgent: true,
      });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeTruthy();

    const dbLead = await prisma.lead.findFirst({
      where: { id: res.body.id },
      select: {
        availability: true,
        progress: true,
        commissioned: true,
        urgent: true,
      },
    });

    expect(dbLead?.availability).toBe("AVAILABLE");
    expect(dbLead?.progress).toBe("NEW");
    expect(dbLead?.commissioned).toBe(false);
    expect(dbLead?.urgent).toBe(true);
  });

  it("should deny consultant", async () => {
    const consultantId = `consult_${crypto.randomUUID()}`;

    await prisma.user.create({
      data: {
        id: consultantId,
        email: `${consultantId}@test.com`,
        password: "hash",
        name: "Consultant",
        phone: "11999990000",
        role: "CONSULTANT",
        active: true,
        credits: 0,
        consultant: { create: {} },
      },
    });

    const token = generateTestToken({ sub: consultantId, role: "CONSULTANT" });

    const res = await request(app)
      .post("/leads")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Lead E2E Deny",
        phone: "11911112222",
        vehiclePlate: "E2E-NEW-2",
        vehicleType: "CARRO",
        city: "São Paulo",
        state: "SP",
      });

    expect(res.status).toBe(403);

    await prisma.consultantProfile.deleteMany({
      where: { userId: consultantId },
    });
    await prisma.user.deleteMany({ where: { id: consultantId } });
  });
});
