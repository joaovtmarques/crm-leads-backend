import type {
  ApproveLeadRequestUseCase,
  ApproveLeadRequestCommand,
  ApproveLeadRequestResult,
} from "./ApproveLeadRequestUseCase";

import {
  LeadRequestInvalidStatusError,
  LeadRequestNotFoundError,
  NotEnoughCreditsError,
} from "../../errors/LeadRequestErrors";
import { prisma } from "@/infra/prisma/prismaClient";
import type { LeadRequestRepository } from "../../repository/LeadRequestRepository";
import type { LeadRepository } from "@/domain/lead/repository/LeadRepository";
import type { PurchaseRepository } from "@/domain/purchase/repository/PurchaseRepository";
import type { UserCreditsRepository } from "@/domain/user/repository/UserCreditsRepository";
import type { LeadRequestStatus } from "../../enums/LeadRequestStatus";

export class ApproveLeadRequestUseCaseImpl implements ApproveLeadRequestUseCase {
  constructor(
    private readonly leadRequestRepo: LeadRequestRepository,
    private readonly leadRepo: LeadRepository,
    private readonly purchaseRepo: PurchaseRepository,
    private readonly userCreditsRepo: UserCreditsRepository
  ) {}

  async execute(
    command: ApproveLeadRequestCommand
  ): Promise<ApproveLeadRequestResult> {
    const found = await this.leadRequestRepo.findById(command.requestId);
    if (!found) throw new LeadRequestNotFoundError();

    if (!["PENDING", "IN_REVIEW"].includes(found.status)) {
      throw new LeadRequestInvalidStatusError();
    }

    const consultantProfile = await prisma.consultantProfile.findUnique({
      where: { id: found.consultantId },
      select: { userId: true },
    });

    if (!consultantProfile?.userId) {
      throw new LeadRequestNotFoundError();
    }

    const userId = consultantProfile.userId;
    const leadCount = found.leadIds.length;

    const availableCredits = await this.userCreditsRepo.getCredits(userId);
    if (availableCredits < leadCount) {
      throw new NotEnoughCreditsError();
    }

    const purchases = await this.purchaseRepo.findAvailableByUserId(userId);
    const totalRemaining = purchases.reduce((acc, p) => acc + p.remaining, 0);
    if (totalRemaining < leadCount) {
      throw new NotEnoughCreditsError();
    }

    await prisma.$transaction(async () => {
      // Entrega os leads ao usuário (CONSUMED + consumedById + progress NEW)
      await this.leadRepo.deliverToUser({ leadIds: found.leadIds, userId });

      // Debita purchases FIFO
      let toDebit = leadCount;
      for (const p of purchases) {
        if (toDebit <= 0) break;
        const debitHere = Math.min(p.remaining, toDebit);
        await this.purchaseRepo.decrementRemaining(p.id, debitHere);
        toDebit -= debitHere;
      }

      // Debita saldo do user
      await this.userCreditsRepo.decrementCredits(userId, leadCount);

      // Marca request como APPROVED
      await this.leadRequestRepo.updateStatus(
        command.requestId,
        "APPROVED" as LeadRequestStatus
      );
    });

    return {
      id: found.id,
      status: "APPROVED",
      deliveredLeadIds: found.leadIds,
      creditsDebited: leadCount,
    };
  }
}
