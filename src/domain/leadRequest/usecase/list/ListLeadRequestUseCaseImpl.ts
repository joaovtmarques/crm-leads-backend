import type {
  ListLeadRequestsUseCase,
  ListLeadRequestsCommand,
  ListLeadRequestsResult,
} from "./ListLeadRequestsUseCase";
import type { LeadRequestRepository } from "../../repository/LeadRequestRepository";
import type { LeadRequestStatus } from "../../enums/LeadRequestStatus";

export class ListLeadRequestsUseCaseImpl implements ListLeadRequestsUseCase {
  constructor(private readonly leadRequestRepo: LeadRequestRepository) {}

  async execute(
    command: ListLeadRequestsCommand
  ): Promise<ListLeadRequestsResult> {
    const status = command.status
      ? (command.status as LeadRequestStatus)
      : undefined;

    const rows = await this.leadRequestRepo.list({
      status,
      consultantId: command.consultantId,
    });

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
