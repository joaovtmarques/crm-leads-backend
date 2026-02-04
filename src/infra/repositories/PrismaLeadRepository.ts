import type {
  LeadRepository,
  LeadEntity,
} from "@/domain/lead/repository/LeadRepository";
import type { LeadAvailability } from "@/domain/lead/enums/LeadAvailability";
import type { PrismaClient } from "@prisma/client";

export class PrismaLeadRepository implements LeadRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findManyByIds(ids: string[]): Promise<LeadEntity[]> {
    const rows = await this.prisma.lead.findMany({
      where: { id: { in: ids } },
      select: { id: true, availability: true },
    });

    return rows.map((r) => ({
      id: r.id,
      availability: r.availability as LeadAvailability,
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
    await this.prisma.lead.updateMany({
      where: { id: { in: params.leadIds } },
      data: {
        availability: "CONSUMED",
        consumedById: params.userId,
        progress: "NEW",
      },
    });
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
}
