import type { PrismaClient } from "@prisma/client";
import type { AffiliateProfileRepository } from "@/domain/affiliate/repository/AffiliateProfileRepository";
import { AffiliateProfile } from "@/domain/affiliate/model/AffiliateProfile";

function decimalToCents(value: any): number {
  const n = Number(value?.toString?.() ?? value);
  return Math.round(n * 100);
}

function centsToDecimalString(cents: number): string {
  return (cents / 100).toFixed(2);
}

export class PrismaAffiliateProfileRepository implements AffiliateProfileRepository {
  constructor(private readonly prisma: PrismaClient) {}

  // ⚠️ método extra (não está na interface) mas você já usa na listagem
  async listWithUsers(params: {
    q?: string;
    active?: boolean;
    page: number;
    pageSize: number;
  }): Promise<{ total: number; rows: any[] }> {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (typeof params.active === "boolean") {
      where.user = { active: params.active };
    }

    if (params.q && params.q.trim().length > 0) {
      const q = params.q.trim();
      where.user = {
        ...(where.user ?? {}),
        OR: [
          { name: { contains: q } },
          { email: { contains: q } },
          { phone: { contains: q } },
        ],
      };
    }

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.affiliateProfile.count({ where }),
      this.prisma.affiliateProfile.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          balance: true,
          approvedLeads: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              active: true,
              createdAt: true,
            },
          },
        },
      }),
    ]);

    return {
      total,
      rows: rows.map((r) => ({
        affiliateProfileId: r.id,
        balanceCents: decimalToCents(r.balance),
        approvedLeads: r.approvedLeads,
        createdAt: r.createdAt,
        user: r.user,
      })),
    };
  }

  async create(profile: AffiliateProfile): Promise<void> {
    const p = profile.toJSON();

    await this.prisma.affiliateProfile.create({
      data: {
        id: p.id,
        userId: p.userId,
        balance: centsToDecimalString(p.balanceCents),
        approvedLeads: p.approvedLeads,
        createdAt: p.createdAt,
      },
    });
  }

  async save(profile: AffiliateProfile): Promise<void> {
    const p = profile.toJSON();

    await this.prisma.affiliateProfile.update({
      where: { id: p.id },
      data: {
        balance: centsToDecimalString(p.balanceCents),
        approvedLeads: p.approvedLeads,
      },
    });
  }

  async findById(id: string): Promise<AffiliateProfile | null> {
    const row = await this.prisma.affiliateProfile.findUnique({
      where: { id },
      select: {
        id: true,
        userId: true,
        balance: true,
        approvedLeads: true,
        createdAt: true,
      },
    });

    if (!row) return null;

    return AffiliateProfile.create({
      id: row.id,
      userId: row.userId,
      balanceCents: decimalToCents(row.balance),
      approvedLeads: row.approvedLeads,
      createdAt: row.createdAt,
    });
  }

  async findByUserId(userId: string): Promise<AffiliateProfile | null> {
    const row = await this.prisma.affiliateProfile.findFirst({
      where: { userId },
      select: {
        id: true,
        userId: true,
        balance: true,
        approvedLeads: true,
        createdAt: true,
      },
    });

    if (!row) return null;

    return AffiliateProfile.create({
      id: row.id,
      userId: row.userId,
      balanceCents: decimalToCents(row.balance),
      approvedLeads: row.approvedLeads,
      createdAt: row.createdAt,
    });
  }
}
