import request from "supertest";
import crypto from "node:crypto";

import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(20000);

describe("Admin - Packages (e2e)", () => {
  const app = createTestApp();

  const adminId = `admin_${crypto.randomUUID()}`;
  const consultantId = `consult_${crypto.randomUUID()}`;

  let createdPackageId = "";

  afterAll(async () => {
    if (createdPackageId) {
      await prisma.package.deleteMany({ where: { id: createdPackageId } });
    }

    await prisma.consultantProfile.deleteMany({
      where: { userId: consultantId },
    });
    await prisma.user.deleteMany({ where: { id: consultantId } });
    await prisma.user.deleteMany({ where: { id: adminId } });
  });

  it("should allow admin to create and update package (toggle active/highlight/order)", async () => {
    await prisma.user.create({
      data: {
        id: adminId,
        name: "Admin",
        email: `${adminId}@test.com`,
        password: "hash",
        phone: "11999990000",
        role: "ADMIN",
        active: true,
        credits: 0,
      },
    });

    const adminToken = generateTestToken({ sub: adminId, role: "ADMIN" });

    const createRes = await request(app)
      .post("/packages")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: `Test Package ${crypto.randomUUID()}`,
        leads: 10,
        bonus: 2,
        price: "19.90",
        order: 5,
        active: true,
        highlight: false,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.id).toBeTruthy();

    createdPackageId = createRes.body.id;

    const updateRes = await request(app)
      .patch(`/packages/${createdPackageId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        active: false,
        highlight: true,
        order: 1,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.id).toBe(createdPackageId);

    const dbPkg = await prisma.package.findUnique({
      where: { id: createdPackageId },
      select: {
        active: true,
        highlight: true,
        order: true,
        leads: true,
        bonus: true,
        totalLeads: true,
        price: true,
      },
    });

    expect(dbPkg?.active).toBe(false);
    expect(dbPkg?.highlight).toBe(true);
    expect(dbPkg?.order).toBe(1);
    expect(dbPkg?.leads).toBe(10);
    expect(dbPkg?.bonus).toBe(2);
    expect(dbPkg?.totalLeads).toBe(12);
    expect(Number(dbPkg?.price)).toBeCloseTo(19.9, 2);
  });

  it("should deny non-admin", async () => {
    await prisma.user.create({
      data: {
        id: consultantId,
        name: "Consultant",
        email: `${consultantId}@test.com`,
        password: "hash",
        phone: "11999991111",
        role: "CONSULTANT",
        active: true,
        credits: 0,
        consultant: { create: {} },
      },
    });

    const token = generateTestToken({ sub: consultantId, role: "CONSULTANT" });

    const res = await request(app)
      .post("/packages")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: `Denied ${crypto.randomUUID()}`,
        leads: 10,
        bonus: 0,
        price: "19.90",
        order: 0,
      });

    expect(res.status).toBe(403);
  });
});
