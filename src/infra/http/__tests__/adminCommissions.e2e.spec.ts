import request from "supertest";
import crypto from "node:crypto";

import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(20000);

describe("Admin - Commissions (e2e)", () => {
  const app = createTestApp();

  const adminId = `admin_${crypto.randomUUID()}`;
  const affiliateUserId = `aff_user_${crypto.randomUUID()}`;

  const adminEmail = `${adminId}@test.com`;
  const affiliateEmail = `${affiliateUserId}@test.com`;

  let adminToken = "";

  let affiliateProfileId = "";
  let leadId = "";
  let commissionId = "";

  afterAll(async () => {
    // ordem por FK
    if (commissionId) {
      await prisma.commission.deleteMany({ where: { id: commissionId } });
    }

    if (leadId) {
      await prisma.lead.deleteMany({ where: { id: leadId } });
    }

    if (affiliateProfileId) {
      await prisma.affiliateProfile.deleteMany({
        where: { id: affiliateProfileId },
      });
    }

    await prisma.user.deleteMany({ where: { id: affiliateUserId } });
    await prisma.user.deleteMany({ where: { id: adminId } });
  });

  it("should list pending commissions and approve one", async () => {
    // cria admin
    await prisma.user.create({
      data: {
        id: adminId,
        name: "Admin",
        email: adminEmail,
        password: "hash",
        phone: "11999990000",
        role: "ADMIN",
        active: true,
        credits: 0,
      },
    });

    adminToken = generateTestToken({ sub: adminId, role: "ADMIN" });

    // cria afiliado + profile
    const affiliateUser = await prisma.user.create({
      data: {
        id: affiliateUserId,
        name: "Affiliate",
        email: affiliateEmail,
        password: "hash",
        phone: "11999991111",
        role: "AFFILIATE",
        active: true,
        credits: 0,
        affiliate: {
          create: {
            // balance default 0, approvedLeads default 0
          },
        },
      },
      select: {
        affiliate: { select: { id: true } },
      },
    });

    affiliateProfileId = affiliateUser.affiliate!.id;

    // cria lead vinculado ao affiliate (não é obrigatório pra commission, mas faz sentido)
    const lead = await prisma.lead.create({
      data: {
        name: "Lead Commission",
        email: "lead@test.com",
        phone: "11911112222",
        vehiclePlate: "COM-1234",
        vehicleType: "CARRO",
        city: "São Paulo",
        state: "SP",
        affiliateId: affiliateProfileId,
      },
      select: { id: true },
    });

    leadId = lead.id;

    // cria comissão PENDING
    const commission = await prisma.commission.create({
      data: {
        affiliateId: affiliateProfileId,
        leadId,
        value: "15.50",
        status: "PENDING",
      },
      select: { id: true },
    });

    commissionId = commission.id;

    // lista pendentes
    const listRes = await request(app)
      .get("/admin/payments/commissions?status=PENDING&page=1&pageSize=20")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(listRes.status).toBe(200);
    expect(Array.isArray(listRes.body.items)).toBe(true);

    const found = listRes.body.items.find((c: any) => c.id === commissionId);
    expect(found).toBeTruthy();

    // aprova
    const approveRes = await request(app)
      .patch(`/admin/payments/commissions/${commissionId}/approve`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(approveRes.status).toBe(200);
    expect(approveRes.body.commissionId).toBe(commissionId);

    // valida DB: commission APPROVED + approvedBy preenchido
    const dbCommission = await prisma.commission.findUnique({
      where: { id: commissionId },
      select: { status: true, approvedAt: true, approvedBy: true },
    });

    expect(dbCommission?.status).toBe("APPROVED");
    expect(dbCommission?.approvedAt).toBeTruthy();
    expect(dbCommission?.approvedBy).toBe(adminId);

    // valida DB: lead commissioned true
    const dbLead = await prisma.lead.findUnique({
      where: { id: leadId },
      select: { commissioned: true },
    });

    expect(dbLead?.commissioned).toBe(true);

    // valida DB: affiliate balance incrementado + approvedLeads incrementado
    const dbAffiliate = await prisma.affiliateProfile.findUnique({
      where: { id: affiliateProfileId },
      select: { balance: true, approvedLeads: true },
    });

    // Prisma Decimal pode ser string/Decimal; usa toString() pra garantir
    expect(dbAffiliate?.balance.toString()).toBe("15.5");
    expect(dbAffiliate?.approvedLeads).toBe(1);
  });

  it("should deny access for non-admin", async () => {
    const consultantId = `consult_${crypto.randomUUID()}`;

    await prisma.user.create({
      data: {
        id: consultantId,
        name: "Consultant",
        email: `${consultantId}@test.com`,
        password: "hash",
        phone: "11999992222",
        role: "CONSULTANT",
        active: true,
        credits: 0,
        consultant: { create: {} },
      },
    });

    const token = generateTestToken({ sub: consultantId, role: "CONSULTANT" });

    const res = await request(app)
      .get("/admin/payments/commissions?status=PENDING&page=1&pageSize=20")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);

    await prisma.consultantProfile.deleteMany({
      where: { userId: consultantId },
    });
    await prisma.user.deleteMany({ where: { id: consultantId } });
  });
});
