import type { ConsultantProfileRepository } from "@/domain/consultant/repository/ConsultantProfileRepository";
import type {
  ListMyLeadRequestsUseCase,
  ListMyLeadRequestsCommand,
  ListMyLeadRequestsResult,
} from "./ListMyLeadRequestsUseCase";
import type { LeadRequestRepository } from "../../repository/LeadRequestRepository";

export class ListMyLeadRequestsUseCaseImpl implements ListMyLeadRequestsUseCase {
  constructor(
    private readonly consultantProfileRepo: ConsultantProfileRepository,
    private readonly leadRequestRepo: LeadRequestRepository
  ) {}

  async execute(
    command: ListMyLeadRequestsCommand
  ): Promise<ListMyLeadRequestsResult> {
    const consultantId = await this.consultantProfileRepo.findIdByUserId(
      command.userId
    );
    if (!consultantId) {
      return { items: [] };
    }

    const rows = await this.leadRequestRepo.findByConsultantId(consultantId);

    return {
      items: rows.map((r) => ({
        id: r.id,
        status: r.status,
        consultantId: r.consultantId,
        leadIds: r.leadIds,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    };
  }
}
