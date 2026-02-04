import { prisma } from "@/infra/prisma/prismaClient";

afterAll(async () => {
  await prisma.$disconnect();
});
