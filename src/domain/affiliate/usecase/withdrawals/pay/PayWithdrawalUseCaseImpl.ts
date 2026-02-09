import type {
  PayWithdrawalUseCase,
  PayWithdrawalCommand,
  PayWithdrawalResult,
} from "./PayWithdrawalUseCase";

import type { WithdrawalRequestRepository } from "@/domain/affiliate/repository/WithdrawalRequestRepository";
import type { AffiliateProfileRepository } from "@/domain/affiliate/repository/AffiliateProfileRepository";
import {
  AffiliateProfileNotFoundError,
  InsufficientAffiliateBalanceError,
  UnauthorizedWithdrawalActionError,
  WithdrawalInvalidStatusError,
  WithdrawalNotFoundError,
} from "@/domain/affiliate/errors/WithdrawalErrors";
import { WithdrawalStatus } from "@/domain/affiliate/model/WithdrawalRequest";

export class PayWithdrawalUseCaseImpl implements PayWithdrawalUseCase {
  constructor(
    private readonly affiliateProfileRepository: AffiliateProfileRepository,
    private readonly withdrawalRequestRepository: WithdrawalRequestRepository
  ) {}

  async execute(command: PayWithdrawalCommand): Promise<PayWithdrawalResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new UnauthorizedWithdrawalActionError();
    }

    const withdrawal = await this.withdrawalRequestRepository.findById(
      command.withdrawalId
    );
    if (!withdrawal) throw new WithdrawalNotFoundError();

    if (withdrawal.toJSON().status !== WithdrawalStatus.AWAITING_PAYMENT) {
      throw new WithdrawalInvalidStatusError();
    }

    const affiliate = await this.affiliateProfileRepository.findById(
      withdrawal.toJSON().affiliateId
    );
    if (!affiliate) throw new AffiliateProfileNotFoundError();

    if (affiliate.balanceCents < withdrawal.toJSON().amountCents) {
      throw new InsufficientAffiliateBalanceError();
    }

    affiliate.debitBalanceCents(withdrawal.toJSON().amountCents);
    withdrawal.markPaid();

    // ⚠️ ideal é transação no Prisma. Como estamos no padrão repository, mantemos 2 saves.
    // Se você quiser, a gente evolui pra um UnitOfWork depois.
    await this.affiliateProfileRepository.save(affiliate);
    await this.withdrawalRequestRepository.save(withdrawal);

    return {
      id: withdrawal.toJSON().id,
      status: withdrawal.toJSON().status,
    };
  }
}
