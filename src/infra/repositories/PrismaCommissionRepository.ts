import type { PrismaClient } from "@prisma/client";
import {
  Commission,
  CommissionStatus,
} from "@/domain/affiliate/model/Commission";
import type {
  CommissionRepository,
  ListCommissionsParams,
  ListCommissionsResult,
} from "@/domain/affiliate/repository/CommissionRepository";

export class PrismaCommissionRepository implements CommissionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toCents(value: any): number {
    if (value?.toNumber) return Math.round(value.toNumber() * 100);
    if (typeof value === "number") return Math.round(value * 100);
    return Math.round(Number(value) * 100);
  }

  private toDecimalStringFromCents(valueCents: number): string {
    return (valueCents / 100).toFixed(2);
  }

  async create(commission: Commission): Promise<void> {
    const c = commission.toJSON();

    await this.prisma.commission.create({
      data: {
        id: c.id,
        affiliateId: c.affiliateId,
        leadId: c.leadId,
        value: this.toDecimalStringFromCents(c.valueCents),
        status: c.status as any,
        approvedAt: c.approvedAt ?? null,
        approvedBy: c.approvedBy ?? null,
        createdAt: c.createdAt,
      },
    });
  }

  async save(commission: Commission): Promise<void> {
    const c = commission.toJSON();

    await this.prisma.commission.update({
      where: { id: c.id },
      data: {
        status: c.status as any,
        approvedAt: c.approvedAt ?? null,
        approvedBy: c.approvedBy ?? null,
      },
    });
  }

  async findById(id: string): Promise<Commission | null> {
    const row = await this.prisma.commission.findUnique({
      where: { id },
      select: {
        id: true,
        affiliateId: true,
        leadId: true,
        value: true,
        status: true,
        approvedAt: true,
        approvedBy: true,
        createdAt: true,
      },
    });

    if (!row) return null;

    return Commission.create({
      id: row.id,
      affiliateId: row.affiliateId,
      leadId: row.leadId,
      valueCents: this.toCents(row.value),
      status: row.status as any,
      approvedAt: row.approvedAt ?? undefined,
      approvedBy: row.approvedBy ?? undefined,
      createdAt: row.createdAt,
    });
  }

  async list(params: ListCommissionsParams): Promise<ListCommissionsResult> {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (params.status) where.status = params.status;

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.commission.count({ where }),
      this.prisma.commission.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          affiliateId: true,
          leadId: true,
          value: true,
          status: true,
          approvedAt: true,
          approvedBy: true,
          createdAt: true,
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
          lead: {
            select: {
              id: true,
              name: true,
              phone: true,
              vehiclePlate: true,
              city: true,
              state: true,
              commissioned: true,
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
        leadId: r.leadId,
        valueCents: this.toCents(r.value),
        status: r.status as CommissionStatus,
        approvedAt: r.approvedAt,
        approvedBy: r.approvedBy,
        createdAt: r.createdAt,
        affiliate: r.affiliate,
        lead: r.lead,
      })),
    };
  }
}
