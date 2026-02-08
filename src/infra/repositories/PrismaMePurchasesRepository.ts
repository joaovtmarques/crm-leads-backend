import type { PrismaClient } from "@prisma/client";
import type {
  ListMyPurchasesRepositoryResult,
  MePurchasesRepository,
} from "@/domain/me/repository/MePurchasesRepository";

export class PrismaMePurchasesRepository implements MePurchasesRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async listMyPurchases(params: {
    userId: string;
    page: number;
    pageSize: number;
  }): Promise<ListMyPurchasesRepositoryResult> {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.purchase.count({
        where: { userId: params.userId },
      }),
      this.prisma.purchase.findMany({
        where: { userId: params.userId },
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        include: {
          package: {
            select: {
              id: true,
              name: true,
              totalLeads: true,
              price: true,
            },
          },
        },
      }),
    ]);

    return {
      total,
      rows: rows.map((r) => ({
        id: r.id,
        type: String(r.type),
        remaining: r.remaining,
        createdAt: r.createdAt,
        package: {
          id: r.package.id,
          name: r.package.name,
          totalLeads: r.package.totalLeads,
          price: r.package.price.toString(),
        },
      })),
    };
  }
}
