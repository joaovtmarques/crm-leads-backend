import request from "supertest";
import { prisma } from "@/infra/prisma/prismaClient";
import { createTestApp } from "@/infra/http/__tests__/testApp";

describe("GET /affiliates (e2e)", () => {
  const app = createTestApp();

  const adminEmail = `admin_aff_${Date.now()}@test.com`;
  const adminPassword = "123456";

  const affiliateEmail = `affiliate_${Date.now()}@test.com`;
  const affiliatePassword = "123456";

  afterAll(async () => {
    await prisma.refreshToken.deleteMany({
      where: { user: { email: affiliateEmail } },
    });
    await prisma.affiliateProfile.deleteMany({
      where: { user: { email: affiliateEmail } },
    });
    await prisma.user.deleteMany({ where: { email: affiliateEmail } });

    await prisma.refreshToken.deleteMany({
      where: { user: { email: adminEmail } },
    });
    await prisma.user.deleteMany({ where: { email: adminEmail } });
  });

  it("should list affiliates for admin", async () => {
    await request(app).post("/users").send({
      name: "Admin",
      email: adminEmail,
      password: adminPassword,
      phone: "11999999999",
      cpf: "00000000000",
      role: "ADMIN",
    });

    const loginAdmin = await request(app).post("/auth/login").send({
      email: adminEmail,
      password: adminPassword,
    });

    const token = loginAdmin.body.accessToken as string;
    expect(token).toBeTruthy();

    await request(app).post("/users").send({
      name: "Affiliate One",
      email: affiliateEmail,
      password: affiliatePassword,
      phone: "11988887777",
      cpf: "00000000000",
      role: "AFFILIATE",
    });

    const createdAffiliateUser = await prisma.user.findUnique({
      where: { email: affiliateEmail },
      select: { id: true },
    });

    expect(createdAffiliateUser?.id).toBeTruthy();

    const existingProfile = await prisma.affiliateProfile.findFirst({
      where: { userId: createdAffiliateUser!.id },
      select: { id: true },
    });

    if (!existingProfile) {
      await prisma.affiliateProfile.create({
        data: {
          userId: createdAffiliateUser!.id,
          consultantId: null,
          balance: "0",
          approvedLeads: 0,
        },
      });
    }

    const res = await request(app)
      .get("/affiliates?page=1&pageSize=20")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);

    const found = res.body.items.find((i: any) => i.email === affiliateEmail);
    expect(found).toBeTruthy();
    expect(found).toHaveProperty("affiliateProfileId");
    expect(found).toHaveProperty("balanceCents");
    expect(found).toHaveProperty("approvedLeads");
  });

  it("should deny access for non-admin", async () => {
    const consultantEmail = `consultant_aff_${Date.now()}@test.com`;
    const consultantPassword = "123456";

    await request(app).post("/users").send({
      name: "Consultant",
      email: consultantEmail,
      password: consultantPassword,
      phone: "11977776666",
      cpf: "00000000000",
      role: "CONSULTANT",
    });

    const login = await request(app).post("/auth/login").send({
      email: consultantEmail,
      password: consultantPassword,
    });

    const token = login.body.accessToken as string;

    const res = await request(app)
      .get("/affiliates")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);

    await prisma.refreshToken.deleteMany({
      where: { user: { email: consultantEmail } },
    });
    await prisma.consultantProfile.deleteMany({
      where: { user: { email: consultantEmail } },
    });
    await prisma.user.deleteMany({ where: { email: consultantEmail } });
  });
});
