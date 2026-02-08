/* eslint-disable @typescript-eslint/no-explicit-any */
import type {
  LeadRequestEntity,
  LeadRequestRepository,
  LeadRequestWithItems,
} from "@/domain/leadRequest/repository/LeadRequestRepository";
import type { LeadRequestStatus } from "@/domain/leadRequest/enums/LeadRequestStatus";
import type { PrismaClient } from "@prisma/client";

export class PrismaLeadRequestRepository implements LeadRequestRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(params: {
    consultantId: string;
    leadIds: string[];
  }): Promise<LeadRequestWithItems> {
    const created = await this.prisma.leadRequest.create({
      data: {
        consultantId: params.consultantId,
        items: {
          create: params.leadIds.map((leadId) => ({ leadId })),
        },
      },
      include: {
        items: true,
      },
    });

    return {
      id: created.id,
      consultantId: created.consultantId,
      status: created.status as LeadRequestStatus,
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
      leadIds: created.items.map((i) => i.leadId),
    };
  }

  async findById(requestId: string): Promise<LeadRequestWithItems | null> {
    const found = await this.prisma.leadRequest.findUnique({
      where: { id: requestId },
      include: { items: true },
    });

    if (!found) return null;

    return {
      id: found.id,
      consultantId: found.consultantId,
      status: found.status as LeadRequestStatus,
      createdAt: found.createdAt,
      updatedAt: found.updatedAt,
      leadIds: found.items.map((i) => i.leadId),
    };
  }

  async findByConsultantId(
    consultantId: string
  ): Promise<LeadRequestWithItems[]> {
    const rows = await this.prisma.leadRequest.findMany({
      where: { consultantId },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    return rows.map((r) => ({
      id: r.id,
      consultantId: r.consultantId,
      status: r.status as LeadRequestStatus,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      leadIds: r.items.map((i) => i.leadId),
    }));
  }

  async list(params: {
    status?: LeadRequestStatus;
    consultantId?: string;
  }): Promise<LeadRequestWithItems[]> {
    const rows = await this.prisma.leadRequest.findMany({
      where: {
        status: params.status,
        consultantId: params.consultantId,
      },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    return rows.map((r) => ({
      id: r.id,
      consultantId: r.consultantId,
      status: r.status as LeadRequestStatus,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      leadIds: r.items.map((i) => i.leadId),
    }));
  }

  async updateStatus(
    requestId: string,
    status: LeadRequestStatus
  ): Promise<LeadRequestEntity> {
    const updated = await this.prisma.leadRequest.update({
      where: { id: requestId },
      data: { status: status as any },
    });

    return {
      id: updated.id,
      consultantId: updated.consultantId,
      status: updated.status as LeadRequestStatus,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }

  async countByConsultantIdGroupedByStatus(
    consultantId: string
  ): Promise<Record<string, number>> {
    const rows = await this.prisma.leadRequest.groupBy({
      by: ["status"],
      where: { consultantId },
      _count: { _all: true },
    });

    const result: Record<string, number> = {
      PENDING: 0,
      IN_REVIEW: 0,
      APPROVED: 0,
      REJECTED: 0,
    };

    for (const row of rows) {
      const status = String(row.status);
      result[status] = row._count._all;
    }

    return result;
  }
}
