import type { UserCreditsRepository } from "@/domain/user/repository/UserCreditsRepository";
import type { PrismaClient } from "@prisma/client";

export class PrismaUserCreditsRepository implements UserCreditsRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async decrementCredits(userId: string, amount: number): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { credits: { decrement: amount } },
    });
  }

  async getCredits(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true },
    });

    return user?.credits ?? 0;
  }
}
