/* eslint-disable @typescript-eslint/no-unused-vars */
import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  /**
   * =========================
   * ADMIN
   * =========================
   */
  const adminEmail = "admin@indicar.com";

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Administrador",
      email: adminEmail,
      password: await bcrypt.hash("admin123", 10),
      role: UserRole.ADMIN,
      active: true,
    },
  });

  /**
   * =========================
   * SYSTEM CONFIG
   * =========================
   */
  await prisma.systemConfig.upsert({
    where: { id: "default-config" },
    update: {},
    create: {
      id: "default-config",
      commissionPerLead: 5,
      minLeadsForWithdrawal: 10,
      emergencyCommission: false,
    },
  });

  /**
   * =========================
   * PACKAGES
   * =========================
   */
  const packages = [
    {
      order: 1,
      name: "Avulso",
      leads: 1,
      bonus: 1,
      totalLeads: 2,
      price: 19.9,
      highlight: false,
    },
    {
      order: 2,
      name: "Basic",
      leads: 6,
      bonus: 3,
      totalLeads: 9,
      price: 39.9,
      highlight: false,
    },
    {
      order: 3,
      name: "Start",
      leads: 10,
      bonus: 5,
      totalLeads: 15,
      price: 49.9,
      highlight: true,
    },
    {
      order: 4,
      name: "Premium",
      leads: 20,
      bonus: 10,
      totalLeads: 30,
      price: 69.9,
      highlight: false,
    },
  ];

  for (const pkg of packages) {
    await prisma.package.upsert({
      where: { name: pkg.name },
      update: {},
      create: {
        ...pkg,
        active: true,
      },
    });
  }
}

main()
  .catch((e) => {
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
