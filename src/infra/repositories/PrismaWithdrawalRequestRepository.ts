import type { PrismaClient } from "@prisma/client";
import {
  WithdrawalRequest,
  WithdrawalStatus,
} from "@/domain/affiliate/model/WithdrawalRequest";
import type {
  WithdrawalRequestRepository,
  ListWithdrawalsParams,
  ListWithdrawalsResult,
} from "@/domain/affiliate/repository/WithdrawalRequestRepository";

export class PrismaWithdrawalRequestRepository implements WithdrawalRequestRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toCents(value: any): number {
    if (value?.toNumber) return Math.round(value.toNumber() * 100);
    if (typeof value === "number") return Math.round(value * 100);
    return Math.round(Number(value) * 100);
  }

  private toDecimalStringFromCents(valueCents: number): string {
    return (valueCents / 100).toFixed(2);
  }

  async create(request: WithdrawalRequest): Promise<void> {
    const w = request.toJSON();

    await this.prisma.withdrawalRequest.create({
      data: {
        id: w.id,
        affiliateId: w.affiliateId,
        amount: this.toDecimalStringFromCents(w.amountCents),
        status: w.status as any,
        createdAt: w.createdAt,
      },
    });
  }

  async save(request: WithdrawalRequest): Promise<void> {
    const w = request.toJSON();

    await this.prisma.withdrawalRequest.update({
      where: { id: w.id },
      data: {
        status: w.status as any,
      },
    });
  }

  async findById(id: string): Promise<WithdrawalRequest | null> {
    const row = await this.prisma.withdrawalRequest.findUnique({
      where: { id },
      select: {
        id: true,
        affiliateId: true,
        amount: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!row) return null;

    return WithdrawalRequest.create({
      id: row.id,
      affiliateId: row.affiliateId,
      amountCents: this.toCents(row.amount),
      status: row.status as any,
      createdAt: row.createdAt,
    });
  }

  async findByAffiliateId(
    affiliateId: string,
    status?: WithdrawalStatus
  ): Promise<WithdrawalRequest[]> {
    const where: any = { affiliateId };
    if (status) where.status = status;

    const rows = await this.prisma.withdrawalRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        affiliateId: true,
        amount: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return rows.map((r) =>
      WithdrawalRequest.create({
        id: r.id,
        affiliateId: r.affiliateId,
        amountCents: this.toCents(r.amount),
        status: r.status as any,
        createdAt: r.createdAt,
      })
    );
  }

  async list(params: ListWithdrawalsParams): Promise<ListWithdrawalsResult> {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (params.status) where.status = params.status;

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.withdrawalRequest.count({ where }),
      this.prisma.withdrawalRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          affiliateId: true,
          amount: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          affiliate: {
            select: {
              id: true,
              user: {
                select: {
                  id: true,
                  name: true,
                  email: true,
                  phone: true,
                },
              },
            },
          },
        },
      }),
    ]);

    return {
      total,
      rows: rows.map((r) => ({
        id: r.id,
        affiliateId: r.affiliateId,
        amountCents: this.toCents(r.amount),
        status: r.status as WithdrawalStatus,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        affiliate: r.affiliate,
      })),
    };
  }
}
