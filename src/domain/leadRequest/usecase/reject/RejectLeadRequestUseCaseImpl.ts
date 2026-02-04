import type {
  RejectLeadRequestUseCase,
  RejectLeadRequestCommand,
  RejectLeadRequestResult,
} from "./RejectLeadRequestUseCase";

import {
  LeadRequestInvalidStatusError,
  LeadRequestNotFoundError,
} from "../../errors/LeadRequestErrors";
import { prisma } from "@/infra/prisma/prismaClient";
import type { LeadRequestRepository } from "../../repository/LeadRequestRepository";
import type { LeadRepository } from "@/domain/lead/repository/LeadRepository";
import type { LeadAvailability } from "@/domain/lead/enums/LeadAvailability";
import type { LeadRequestStatus } from "../../enums/LeadRequestStatus";

export class RejectLeadRequestUseCaseImpl implements RejectLeadRequestUseCase {
  constructor(
    private readonly leadRequestRepo: LeadRequestRepository,
    private readonly leadRepo: LeadRepository
  ) {}

  async execute(
    command: RejectLeadRequestCommand
  ): Promise<RejectLeadRequestResult> {
    const found = await this.leadRequestRepo.findById(command.requestId);
    if (!found) throw new LeadRequestNotFoundError();

    if (!["PENDING", "IN_REVIEW"].includes(found.status)) {
      throw new LeadRequestInvalidStatusError();
    }

    const updated = await prisma.$transaction(async () => {
      await this.leadRepo.setAvailabilityMany({
        leadIds: found.leadIds,
        availability: "AVAILABLE" as LeadAvailability,
      });
      return this.leadRequestRepo.updateStatus(
        command.requestId,
        "REJECTED" as LeadRequestStatus
      );
    });

    return {
      id: updated.id,
      status: updated.status,
    };
  }
}
