import type {
  RejectWithdrawalUseCase,
  RejectWithdrawalCommand,
  RejectWithdrawalResult,
} from "./RejectWithdrawalUseCase";

import type { WithdrawalRequestRepository } from "@/domain/affiliate/repository/WithdrawalRequestRepository";
import {
  UnauthorizedWithdrawalActionError,
  WithdrawalInvalidStatusError,
  WithdrawalNotFoundError,
} from "@/domain/affiliate/errors/WithdrawalErrors";
import { WithdrawalStatus } from "@/domain/affiliate/model/WithdrawalRequest";

export class RejectWithdrawalUseCaseImpl implements RejectWithdrawalUseCase {
  constructor(
    private readonly withdrawalRequestRepository: WithdrawalRequestRepository
  ) {}

  async execute(
    command: RejectWithdrawalCommand
  ): Promise<RejectWithdrawalResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new UnauthorizedWithdrawalActionError();
    }

    const withdrawal = await this.withdrawalRequestRepository.findById(
      command.withdrawalId
    );
    if (!withdrawal) throw new WithdrawalNotFoundError();

    if (withdrawal.toJSON().status === WithdrawalStatus.PAID) {
      throw new WithdrawalInvalidStatusError();
    }

    withdrawal.markRejected();
    await this.withdrawalRequestRepository.save(withdrawal);

    return {
      id: withdrawal.toJSON().id,
      status: withdrawal.toJSON().status,
    };
  }
}
