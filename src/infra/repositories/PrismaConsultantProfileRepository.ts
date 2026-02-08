import type { ConsultantProfileRepository } from "@/domain/consultant/repository/ConsultantProfileRepository";
import type { PrismaClient } from "@prisma/client";

export class PrismaConsultantProfileRepository implements ConsultantProfileRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findIdByUserId(userId: string): Promise<string | null> {
    const profile = await this.prisma.consultantProfile.findUnique({
      where: { userId },
      select: { id: true },
    });

    return profile?.id ?? null;
  }

  async findUserIdById(id: string): Promise<string | null> {
    const found = await this.prisma.consultantProfile.findUnique({
      where: { id },
      select: { userId: true },
    });

    return found?.userId ?? null;
  }
}
