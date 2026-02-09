import request from "supertest";
import crypto from "node:crypto";

import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp, generateTestToken } from "./testApp";

jest.setTimeout(20000);

describe("Withdrawals (e2e)", () => {
  const app = createTestApp();

  const affiliateUserId = `aff_user_${crypto.randomUUID()}`;
  let affiliateProfileId = "";
  let withdrawalId = "";

  afterAll(async () => {
    if (withdrawalId) {
      await prisma.withdrawalRequest.deleteMany({
        where: { id: withdrawalId },
      });
    }
    if (affiliateProfileId) {
      await prisma.affiliateProfile.deleteMany({
        where: { id: affiliateProfileId },
      });
    }
    await prisma.user.deleteMany({ where: { id: affiliateUserId } });
  });

  it("should create a withdrawal and list it", async () => {
    await prisma.user.create({
      data: {
        id: affiliateUserId,
        name: "Affiliate",
        email: `${affiliateUserId}@test.com`,
        password: "hash",
        phone: "11999990001",
        role: "AFFILIATE",
        active: true,
        credits: 0,
      },
    });

    const affiliate = await prisma.affiliateProfile.create({
      data: {
        userId: affiliateUserId,
        balance: "50.00",
        approvedLeads: 0,
      },
      select: { id: true },
    });

    affiliateProfileId = affiliate.id;

    const token = generateTestToken({
      sub: affiliateUserId,
      role: "AFFILIATE",
    });

    const createRes = await request(app)
      .post("/withdrawals")
      .set("Authorization", `Bearer ${token}`)
      .send({ amountCents: 2000 });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toHaveProperty("id");
    expect(createRes.body.status).toBe("PENDING");

    withdrawalId = createRes.body.id;

    const listRes = await request(app)
      .get("/withdrawals/me")
      .set("Authorization", `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    const found = listRes.body.items.find((i: any) => i.id === withdrawalId);
    expect(found).toBeTruthy();
    expect(found.amountCents).toBe(2000);
    expect(found.status).toBe("PENDING");
  });

  it("should deny non-affiliate", async () => {
    const otherUserId = `user_${crypto.randomUUID()}`;

    await prisma.user.create({
      data: {
        id: otherUserId,
        name: "Consultant",
        email: `${otherUserId}@test.com`,
        password: "hash",
        phone: "11999990002",
        role: "CONSULTANT",
        active: true,
        credits: 0,
      },
    });

    const token = generateTestToken({ sub: otherUserId, role: "CONSULTANT" });

    const res = await request(app)
      .post("/withdrawals")
      .set("Authorization", `Bearer ${token}`)
      .send({ amountCents: 1000 });

    expect(res.status).toBe(403);

    await prisma.user.deleteMany({ where: { id: otherUserId } });
  });
});
