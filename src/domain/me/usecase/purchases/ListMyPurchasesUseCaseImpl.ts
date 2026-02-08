import type {
  ListMyPurchasesCommand,
  ListMyPurchasesResult,
  ListMyPurchasesUseCase,
} from "./ListMyPurchasesUseCase";

import { OnlyConsultantsAllowedError } from "@/domain/me/errors/MeErrors";
import type { MePurchasesRepository } from "@/domain/me/repository/MePurchasesRepository";

const clampInt = (value: unknown, fallback: number): number => {
  const n = typeof value === "number" ? value : fallback;
  if (!Number.isFinite(n)) return fallback;
  return n;
};

export class ListMyPurchasesUseCaseImpl implements ListMyPurchasesUseCase {
  constructor(private readonly mePurchasesRepo: MePurchasesRepository) {}

  async execute(
    command: ListMyPurchasesCommand
  ): Promise<ListMyPurchasesResult> {
    if (command.role !== "CONSULTANT") {
      throw new OnlyConsultantsAllowedError();
    }

    const page = Math.max(1, clampInt(command.page, 1));
    const pageSize = Math.min(100, Math.max(1, clampInt(command.pageSize, 20)));

    const { total, rows } = await this.mePurchasesRepo.listMyPurchases({
      userId: command.userId,
      page,
      pageSize,
    });

    const items = rows.map((r) => {
      const totalLeads = r.package.totalLeads;
      const remaining = r.remaining;
      const used = Math.max(0, totalLeads - remaining);

      return {
        id: r.id,
        type: r.type,
        purchasedAt: r.createdAt.toISOString(),
        package: r.package,
        remainingLeads: remaining,
        usedLeads: used,
      };
    });

    const summary = items.reduce(
      (acc, item) => {
        acc.totalPurchasedLeads += item.package.totalLeads;
        acc.totalUsedLeads += item.usedLeads;
        acc.totalRemainingLeads += item.remainingLeads;
        return acc;
      },
      {
        totalPurchasedLeads: 0,
        totalUsedLeads: 0,
        totalRemainingLeads: 0,
      }
    );

    return {
      page,
      pageSize,
      total,
      summary,
      items,
    };
  }
}
