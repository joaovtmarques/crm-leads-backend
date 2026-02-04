import request from "supertest";
import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(30000);

describe("E2E /lead-requests", () => {
  const app = createTestApp();

  let adminId: string;
  let consultantUserId: string;
  let consultantProfileId: string;
  let packageId: string;
  let lead1Id: string;
  let lead2Id: string;
  let requestId: string | null;

  beforeEach(async () => {
    adminId = `admin_${crypto.randomUUID()}`;
    consultantUserId = `consult_${crypto.randomUUID()}`;
    packageId = `pkg_${crypto.randomUUID()}`;
    lead1Id = `lead_${crypto.randomUUID()}`;
    lead2Id = `lead_${crypto.randomUUID()}`;
    requestId = null;

    /**
     * Cleanup defensivo PROFISSIONAL:
     * remove somente sobras do próprio suite (caso algum run anterior tenha travado)
     * - não apaga tabela inteira
     * - não mexe em seed (pkg1 etc)
     */
    const leakedPackages = await prisma.package.findMany({
      where: { name: { startsWith: "Basic-pkg_" } },
      select: { id: true },
    });

    if (leakedPackages.length > 0) {
      const leakedPackageIds = leakedPackages.map((p) => p.id);

      await prisma.purchase.deleteMany({
        where: { packageId: { in: leakedPackageIds } },
      });

      await prisma.payment.deleteMany({
        where: { packageId: { in: leakedPackageIds } },
      });

      await prisma.package.deleteMany({
        where: { id: { in: leakedPackageIds } },
      });
    }

    // create admin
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

    // create consultant user + consultant profile
    const consultant = await prisma.user.create({
      data: {
        id: consultantUserId,
        email: `${consultantUserId}@test.com`,
        password: "hash",
        name: "Consultor",
        phone: "11999990001",
        role: "CONSULTANT",
        active: true,
        credits: 2,
        consultant: {
          create: {},
        },
      },
      include: { consultant: true },
    });

    consultantProfileId = consultant.consultant!.id;

    // create package + purchase (FIFO debit)
    await prisma.package.create({
      data: {
        id: packageId,
        name: `Basic-pkg_${packageId}`,
        leads: 2,
        bonus: 0,
        totalLeads: 2,
        price: new Prisma.Decimal("10.00"),
        order: 99,
        active: true,
        highlight: false,
      },
    });

    await prisma.purchase.create({
      data: {
        userId: consultantUserId,
        packageId,
        remaining: 2,
        type: "PAID",
      },
    });

    // create leads AVAILABLE
    await prisma.lead.create({
      data: {
        id: lead1Id,
        name: "Lead 1",
        phone: "11911110000",
        vehiclePlate: "ABC1D23",
        vehicleType: "CARRO",
        city: "São Paulo",
        state: "SP",
        availability: "AVAILABLE",
        progress: "NEW",
        status: "NEW",
        urgent: false,
        commissioned: false,
      },
    });

    await prisma.lead.create({
      data: {
        id: lead2Id,
        name: "Lead 2",
        phone: "11911110001",
        vehiclePlate: "DEF4G56",
        vehicleType: "MOTO",
        city: "São Paulo",
        state: "SP",
        availability: "AVAILABLE",
        progress: "NEW",
        status: "NEW",
        urgent: false,
        commissioned: true,
      },
    });
  });

  afterEach(async () => {
    // cleanup por ids (se o teste rodou até o fim)
    if (requestId) {
      await prisma.leadRequestItem.deleteMany({
        where: { leadRequestId: requestId },
      });

      await prisma.leadRequest.deleteMany({
        where: { id: requestId },
      });
    }

    await prisma.lead.deleteMany({
      where: { id: { in: [lead1Id, lead2Id] } },
    });

    await prisma.purchase.deleteMany({
      where: { userId: consultantUserId },
    });

    await prisma.package.deleteMany({
      where: { id: packageId },
    });

    await prisma.consultantProfile.deleteMany({
      where: { id: consultantProfileId },
    });

    await prisma.user.deleteMany({
      where: { id: { in: [adminId, consultantUserId] } },
    });
  });

  test("consultant requests leads and admin approves consuming credits and delivering leads", async () => {
    const adminToken = generateTestToken({ sub: adminId, role: "ADMIN" });
    const consultantToken = generateTestToken({
      sub: consultantUserId,
      role: "CONSULTANT",
    });

    console.log("[leadRequests.e2e] creating lead request...");

    const createRes = await request(app)
      .post("/lead-requests")
      .set("Authorization", `Bearer ${consultantToken}`)
      .timeout({ response: 20000, deadline: 25000 })
      .send({ leadIds: [lead1Id, lead2Id] });

    console.log("[leadRequests.e2e] create status:", createRes.status);

    expect(createRes.status).toBe(201);
    requestId = createRes.body.id as string;

    console.log("[leadRequests.e2e] approving request:", requestId);

    const approveRes = await request(app)
      .patch(`/lead-requests/${requestId}/approve`)
      .set("Authorization", `Bearer ${adminToken}`)
      .timeout({ response: 20000, deadline: 25000 })
      .send();

    console.log("[leadRequests.e2e] approve status:", approveRes.status);

    expect(approveRes.status).toBe(200);

    const deliveredLeads = await prisma.lead.findMany({
      where: { id: { in: [lead1Id, lead2Id] } },
      select: { availability: true, consumedById: true },
    });

    expect(deliveredLeads.every((l) => l.availability === "CONSUMED")).toBe(
      true
    );
    expect(
      deliveredLeads.every((l) => l.consumedById === consultantUserId)
    ).toBe(true);

    const updatedUser = await prisma.user.findUnique({
      where: { id: consultantUserId },
      select: { credits: true },
    });

    expect(updatedUser?.credits).toBe(0);

    const purchases = await prisma.purchase.findMany({
      where: { userId: consultantUserId },
      select: { remaining: true },
    });

    expect(purchases[0].remaining).toBe(0);
  });
});
