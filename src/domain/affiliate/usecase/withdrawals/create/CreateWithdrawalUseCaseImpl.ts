import crypto from "node:crypto";

import type {
  CreateWithdrawalUseCase,
  CreateWithdrawalCommand,
  CreateWithdrawalResult,
} from "./CreateWithdrawalUseCase";

import type { AffiliateProfileRepository } from "@/domain/affiliate/repository/AffiliateProfileRepository";
import type { WithdrawalRequestRepository } from "@/domain/affiliate/repository/WithdrawalRequestRepository";
import { WithdrawalRequest } from "@/domain/affiliate/model/WithdrawalRequest";
import {
  AffiliateProfileNotFoundError,
  InsufficientAffiliateBalanceError,
  UnauthorizedWithdrawalActionError,
} from "@/domain/affiliate/errors/WithdrawalErrors";

export class CreateWithdrawalUseCaseImpl implements CreateWithdrawalUseCase {
  constructor(
    private readonly affiliateProfileRepository: AffiliateProfileRepository,
    private readonly withdrawalRequestRepository: WithdrawalRequestRepository
  ) {}

  async execute(
    command: CreateWithdrawalCommand
  ): Promise<CreateWithdrawalResult> {
    if (command.requesterRole !== "AFFILIATE") {
      throw new UnauthorizedWithdrawalActionError();
    }

    const affiliate = await this.affiliateProfileRepository.findByUserId(
      command.userId
    );
    if (!affiliate) throw new AffiliateProfileNotFoundError();

    if (affiliate.balanceCents < command.amountCents) {
      throw new InsufficientAffiliateBalanceError();
    }

    const withdrawal = WithdrawalRequest.create({
      id: crypto.randomUUID(),
      affiliateId: affiliate.toJSON().id,
      amountCents: command.amountCents,
    });

    await this.withdrawalRequestRepository.create(withdrawal);

    return {
      id: withdrawal.toJSON().id,
      status: withdrawal.toJSON().status,
    };
  }
}
