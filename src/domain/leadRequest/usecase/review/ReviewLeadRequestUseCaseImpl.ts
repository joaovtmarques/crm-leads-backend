import type { LeadRequestStatus } from "../../enums/LeadRequestStatus";
import {
  LeadRequestInvalidStatusError,
  LeadRequestNotFoundError,
} from "../../errors/LeadRequestErrors";
import type { LeadRequestRepository } from "../../repository/LeadRequestRepository";
import type {
  ReviewLeadRequestCommand,
  ReviewLeadRequestResult,
  ReviewLeadRequestUseCase,
} from "./ReviewLeadRequestUseCase";

export class ReviewLeadRequestUseCaseImpl implements ReviewLeadRequestUseCase {
  constructor(private readonly leadRequestRepo: LeadRequestRepository) {}

  async execute(
    command: ReviewLeadRequestCommand
  ): Promise<ReviewLeadRequestResult> {
    const found = await this.leadRequestRepo.findById(command.requestId);
    if (!found) throw new LeadRequestNotFoundError();

    if (found.status !== "PENDING") {
      throw new LeadRequestInvalidStatusError();
    }

    const updated = await this.leadRequestRepo.updateStatus(
      command.requestId,
      "IN_REVIEW" as LeadRequestStatus
    );

    return {
      id: updated.id,
      status: updated.status,
    };
  }
}
