import type {
  LeadRepository,
  LeadEntity,
  ListConsumedByUserParams,
  ListConsumedByUserResult,
  CreateLeadRepositoryParams,
  CreateLeadRepositoryResult,
} from "@/domain/lead/repository/LeadRepository";
import type { LeadAvailability } from "@/domain/lead/enums/LeadAvailability";
import type { PrismaClient } from "@prisma/client";
import type { ListLeadsResult } from "@/domain/lead/usecase/list/ListLeadsUseCase";
import type { LeadStatus } from "@/domain/lead/model/Lead";
import type { LeadProgressStatus } from "@/domain/lead/enums/LeadProgressStatus";

type FindManyArgs = {
  availability?: LeadAvailability;
  search?: string;
  page?: number;
  pageSize?: number;
};

export class PrismaLeadRepository implements LeadRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(
    params: CreateLeadRepositoryParams
  ): Promise<CreateLeadRepositoryResult> {
    const created = await this.prisma.lead.create({
      data: {
        name: params.lead.name,
        email: params.lead.email ?? null,
        phone: params.lead.phone,

        vehiclePlate: params.lead.vehiclePlate,
        vehicleBrand: params.lead.vehicleBrand ?? null,
        vehicleModel: params.lead.vehicleModel ?? null,
        vehicleYear: params.lead.vehicleYear ?? null,
        vehicleType: params.lead.vehicleType,

        city: params.lead.city,
        state: params.lead.state,

        notes: params.lead.notes ?? null,

        urgent: params.lead.urgent,
        status: params.lead.status as any,

        // defaults do schema:
        // commissioned default false
        // availability default AVAILABLE
        // progress default NEW
      },
      select: { id: true },
    });

    return { id: created.id };
  }

  async findManyByIds(leadIds: string[]): Promise<LeadEntity[]> {
    if (!leadIds?.length) return [];

    const leads = await this.prisma.lead.findMany({
      where: { id: { in: leadIds } },
      orderBy: { createdAt: "asc" },
    });

    return leads.map((l) => ({
      id: l.id,
      name: l.name,
      email: l.email,
      phone: l.phone,
      vehiclePlate: l.vehiclePlate,
      vehicleType: l.vehicleType,
      city: l.city,
      state: l.state,
      notes: l.notes,
      urgent: l.urgent,
      status: l.status as unknown as LeadStatus,
      availability: l.availability as unknown as LeadAvailability,
      progress: l.progress as unknown as LeadProgressStatus,
      createdAt: l.createdAt.toISOString(),
    }));
  }

  async setAvailabilityMany(params: {
    leadIds: string[];
    availability: LeadAvailability;
  }): Promise<void> {
    await this.prisma.lead.updateMany({
      where: { id: { in: params.leadIds } },
      data: { availability: params.availability },
    });
  }

  async deliverToUser(params: {
    leadIds: string[];
    userId: string;
  }): Promise<void> {
    const result = await this.prisma.lead.updateMany({
      where: { id: { in: params.leadIds } },
      data: {
        availability: "CONSUMED",
        consumedById: params.userId,
        progress: "NEW",
      },
    });

    if (result.count !== params.leadIds.length) {
      throw new Error(
        "Falha ao retornar os leads: alguns leads não estavam disponíveis para retorno."
      );
    }
  }

  async markAsRequested(leadIds: string[]): Promise<void> {
    const result = await this.prisma.lead.updateMany({
      where: {
        id: { in: leadIds },
        availability: "AVAILABLE",
      },
      data: {
        availability: "REQUESTED",
      },
    });

    if (result.count !== leadIds.length) {
      throw new Error("Falha ao marcar todos os leads como REQUESTED.");
    }
  }

  async findMany(args: FindManyArgs): Promise<ListLeadsResult> {
    const page = args.page ?? 1;
    const pageSize = args.pageSize ?? 20;

    const search = (args.search ?? "").trim();
    const where: any = {};

    if (args.availability) {
      where.availability = args.availability as any;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { vehiclePlate: { contains: search } },
      ];
    }

    const [leads, total] = await Promise.all([
      this.prisma.lead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.lead.count({ where }),
    ]);

    return {
      leads: leads.map((l) => ({
        id: l.id,
        name: l.name,
        email: l.email,
        phone: l.phone,
        vehiclePlate: l.vehiclePlate,
        vehicleType: l.vehicleType,
        city: l.city,
        state: l.state,
        notes: l.notes,
        urgent: l.urgent,
        status: l.status as unknown as LeadStatus,
        availability: l.availability as unknown as LeadAvailability,
        progress: l.progress as unknown as LeadProgressStatus,
        createdAt: l.createdAt.toISOString(),
      })),
      page,
      pageSize,
      total,
    };
  }

  async listConsumedByUser(
    params: ListConsumedByUserParams
  ): Promise<ListConsumedByUserResult> {
    const skip = (params.page - 1) * params.pageSize;

    const where = {
      consumedById: params.userId,
      availability: "CONSUMED" as any,
    };

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.lead.count({ where }),
      this.prisma.lead.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: params.pageSize,
        select: {
          id: true,
          name: true,
          phone: true,
          vehiclePlate: true,
          vehicleType: true,
          city: true,
          state: true,
          createdAt: true,
        },
      }),
    ]);

    return { total, rows };
  }

  async countConsumedByUserGroupedByProgress(userId: string): Promise<{
    total: number;
    byProgress: Record<string, number>;
  }> {
    const where = {
      consumedById: userId,
      availability: "CONSUMED" as any,
    };

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.lead.count({ where }),
      this.prisma.lead.groupBy({
        by: ["progress"],
        orderBy: { progress: "asc" },
        where,
        _count: { _all: true },
      }),
    ]);

    const byProgress: Record<string, number> = {};
    const typedRows = rows as unknown as Array<{
      progress: unknown;
      _count: { _all: number };
    }>;

    for (const row of typedRows) {
      byProgress[String(row.progress)] = row._count?._all ?? 0;
    }

    return { total, byProgress };
  }
}
