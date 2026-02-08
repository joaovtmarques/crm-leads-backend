/* eslint-disable @typescript-eslint/no-explicit-any */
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
import type { ConsultantProfileRepository } from "@/domain/consultant/repository/ConsultantProfileRepository";
import { PrismaLeadRepository } from "@/infra/repositories/PrismaLeadRepository";
import { PrismaLeadRequestRepository } from "@/infra/repositories/PrismaLeadRequestRepository";
import { PrismaPurchaseRepository } from "@/infra/repositories/PrismaPurchaseRepository";
import { PrismaUserCreditsRepository } from "@/infra/repositories/PrismaUserCreditsRepository";

export class ApproveLeadRequestUseCaseImpl implements ApproveLeadRequestUseCase {
  constructor(
    private readonly leadRequestRepo: LeadRequestRepository,
    private readonly leadRepo: LeadRepository,
    private readonly purchaseRepo: PurchaseRepository,
    private readonly userCreditsRepo: UserCreditsRepository,
    private readonly consultantProfileRepo: ConsultantProfileRepository
  ) {}

  async execute(
    command: ApproveLeadRequestCommand
  ): Promise<ApproveLeadRequestResult> {
    const found = await this.leadRequestRepo.findById(command.requestId);
    if (!found) throw new LeadRequestNotFoundError();

    if (!["PENDING", "IN_REVIEW"].includes(found.status)) {
      throw new LeadRequestInvalidStatusError();
    }

    const userId = await this.consultantProfileRepo.findUserIdById(
      found.consultantId
    );
    if (!userId) {
      throw new LeadRequestNotFoundError();
    }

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

    await prisma.$transaction(async (tx) => {
      const leadRepoTx = new PrismaLeadRepository(tx as any);
      const purchaseRepoTx = new PrismaPurchaseRepository(tx as any);
      const userCreditsRepoTx = new PrismaUserCreditsRepository(tx as any);
      const leadRequestRepoTx = new PrismaLeadRequestRepository(tx as any);

      await leadRepoTx.deliverToUser({ leadIds: found.leadIds, userId });

      // Debita purchases FIFO
      let toDebit = leadCount;
      for (const p of purchases) {
        if (toDebit <= 0) break;
        const debitHere = Math.min(p.remaining, toDebit);
        await purchaseRepoTx.decrementRemaining(p.id, debitHere);
        toDebit -= debitHere;
      }

      // Debita saldo do user
      await userCreditsRepoTx.decrementCredits(userId, leadCount);

      // Marca request como APPROVED
      await leadRequestRepoTx.updateStatus(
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
