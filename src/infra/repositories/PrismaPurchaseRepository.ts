import { PrismaClient } from "@prisma/client";
import { Purchase } from "@/domain/purchase/model/Purchase";
import type { PurchaseRepository } from "@/domain/purchase/repository/PurchaseRepository";
import { PurchaseType } from "@/domain/purchase/enums/PurchaseType";

export class PrismaPurchaseRepository implements PurchaseRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(purchase: Purchase): Promise<void> {
    const data = purchase.toJSON();

    await this.prisma.purchase.create({
      data: {
        id: data.id,
        userId: data.userId,
        packageId: data.packageId,
        remaining: data.remaining,
        type: data.type,
        createdAt: data.createdAt,
      },
    });
  }

  async save(purchase: Purchase): Promise<void> {
    const data = purchase.toJSON();

    await this.prisma.purchase.update({
      where: { id: data.id },
      data: {
        remaining: data.remaining,
        type: data.type,
      },
    });
  }

  async findById(id: string): Promise<Purchase | null> {
    const record = await this.prisma.purchase.findUnique({
      where: { id },
    });

    if (!record) return null;

    return Purchase.create({
      id: record.id,
      userId: record.userId,
      packageId: record.packageId,
      remaining: record.remaining,
      type: record.type as PurchaseType,
      createdAt: record.createdAt,
    });
  }

  async findByUserId(userId: string): Promise<Purchase[]> {
    const records = await this.prisma.purchase.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return records.map((r) =>
      Purchase.create({
        id: r.id,
        userId: r.userId,
        packageId: r.packageId,
        remaining: r.remaining,
        type: r.type as PurchaseType,
        createdAt: r.createdAt,
      })
    );
  }

  async findOldestWithRemaining(userId: string): Promise<Purchase | null> {
    const record = await this.prisma.purchase.findFirst({
      where: {
        userId,
        remaining: { gt: 0 },
      },
      orderBy: { createdAt: "asc" },
    });

    if (!record) return null;

    return Purchase.create({
      id: record.id,
      userId: record.userId,
      packageId: record.packageId,
      remaining: record.remaining,
      type: record.type as PurchaseType,
      createdAt: record.createdAt,
    });
  }

  async existsByUserAndPackageCreatedAt(
    userId: string,
    packageId: string,
    createdAtIso: string
  ): Promise<boolean> {
    const createdAt = new Date(createdAtIso);

    const count = await this.prisma.purchase.count({
      where: {
        userId,
        packageId,
        createdAt,
      },
    });

    return count > 0;
  }

  async findAvailableByUserId(userId: string): Promise<Purchase[]> {
    const rows = await this.prisma.purchase.findMany({
      where: {
        userId,
        remaining: { gt: 0 },
      },
      orderBy: { createdAt: "asc" },
    });

    return rows.map((r) =>
      Purchase.create({
        id: r.id,
        userId: r.userId,
        packageId: r.packageId,
        remaining: r.remaining,
        type: r.type as PurchaseType,
        createdAt: r.createdAt,
      })
    );
  }

  async decrementRemaining(purchaseId: string, amount: number): Promise<void> {
    await this.prisma.purchase.update({
      where: { id: purchaseId },
      data: {
        remaining: { decrement: amount },
      },
    });
  }
}
