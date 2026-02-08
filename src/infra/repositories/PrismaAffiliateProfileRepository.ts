import type { AffiliateProfileRepository } from "@/domain/affiliate/repository/AffiliateProfileRepository";
import type { PrismaClient } from "@prisma/client";

export class PrismaAffiliateProfileRepository implements AffiliateProfileRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toCents(value: any): number {
    // Prisma Decimal geralmente tem .toNumber()
    if (value?.toNumber) return Math.round(value.toNumber() * 100);
    if (typeof value === "number") return Math.round(value * 100);
    return Math.round(Number(value) * 100);
  }

  async listWithUsers(params: {
    q?: string;
    active?: boolean;
    page: number;
    pageSize: number;
  }): Promise<{ total: number; rows: any[] }> {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    // 1) filtra users (porque AffiliateProfile não tem relation "user" no schema)
    const userWhere: any = {};
    if (typeof params.active === "boolean") userWhere.active = params.active;
    if (params.q && params.q.trim().length > 0) {
      const q = params.q.trim();
      userWhere.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ];
    }

    const matchedUsers = await this.prisma.user.findMany({
      where: Object.keys(userWhere).length ? userWhere : undefined,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        active: true,
        createdAt: true,
      },
    });

    const matchedUserIds = matchedUsers.map((u) => u.id);

    // 2) filtra affiliate profiles por userId (se tiver filtro de user)
    const affiliateWhere: any =
      matchedUserIds.length > 0 || Object.keys(userWhere).length
        ? { userId: { in: matchedUserIds } }
        : {};

    const [total, profiles] = await this.prisma.$transaction([
      this.prisma.affiliateProfile.count({ where: affiliateWhere }),
      this.prisma.affiliateProfile.findMany({
        where: affiliateWhere,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          userId: true,
          balance: true,
          approvedLeads: true,
          createdAt: true,
        },
      }),
    ]);

    const usersById = new Map(matchedUsers.map((u) => [u.id, u]));

    return {
      total,
      rows: profiles
        .map((p) => {
          const u = usersById.get(p.userId);
          if (!u) return null;

          return {
            affiliateProfileId: p.id,
            balanceCents: this.toCents(p.balance),
            approvedLeads: p.approvedLeads,
            createdAt: p.createdAt,
            user: u,
          };
        })
        .filter(Boolean),
    };
  }

  async create(data: any): Promise<any> {
    return this.prisma.affiliateProfile.create({ data });
  }

  async save(data: any): Promise<any> {
    return this.prisma.affiliateProfile.update({
      where: { id: data.id },
      data,
    });
  }

  async findById(id: string): Promise<any> {
    return this.prisma.affiliateProfile.findUnique({ where: { id } });
  }

  async findByUserId(userId: string): Promise<any> {
    return this.prisma.affiliateProfile.findFirst({ where: { userId } });
  }
}
