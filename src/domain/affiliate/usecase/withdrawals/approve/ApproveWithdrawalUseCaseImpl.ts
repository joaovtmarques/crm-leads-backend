import type {
  ApproveWithdrawalUseCase,
  ApproveWithdrawalCommand,
  ApproveWithdrawalResult,
} from "./ApproveWithdrawalUseCase";

import type { WithdrawalRequestRepository } from "@/domain/affiliate/repository/WithdrawalRequestRepository";
import {
  UnauthorizedWithdrawalActionError,
  WithdrawalInvalidStatusError,
  WithdrawalNotFoundError,
} from "@/domain/affiliate/errors/WithdrawalErrors";
import { WithdrawalStatus } from "@/domain/affiliate/model/WithdrawalRequest";

export class ApproveWithdrawalUseCaseImpl implements ApproveWithdrawalUseCase {
  constructor(
    private readonly withdrawalRequestRepository: WithdrawalRequestRepository
  ) {}

  async execute(
    command: ApproveWithdrawalCommand
  ): Promise<ApproveWithdrawalResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new UnauthorizedWithdrawalActionError();
    }

    const withdrawal = await this.withdrawalRequestRepository.findById(
      command.withdrawalId
    );
    if (!withdrawal) throw new WithdrawalNotFoundError();

    if (withdrawal.toJSON().status !== WithdrawalStatus.PENDING) {
      throw new WithdrawalInvalidStatusError();
    }

    withdrawal.markAwaitingPayment();
    await this.withdrawalRequestRepository.save(withdrawal);

    return {
      id: withdrawal.toJSON().id,
      status: withdrawal.toJSON().status,
    };
  }
}
