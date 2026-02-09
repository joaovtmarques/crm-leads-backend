import type { PrismaClient } from "@prisma/client";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import {
  WithdrawalInvalidStatusError,
  WithdrawalNotFoundError,
} from "@/domain/affiliate/errors/WithdrawalErrors";

import type {
  ApproveWithdrawalCommand,
  ApproveWithdrawalResult,
  ApproveWithdrawalUseCase,
} from "./ApproveWithdrawalUseCase";

export class ApproveWithdrawalUseCaseImpl implements ApproveWithdrawalUseCase {
  constructor(private readonly prisma: PrismaClient) {}

  async execute(
    command: ApproveWithdrawalCommand
  ): Promise<ApproveWithdrawalResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const w = await this.prisma.withdrawalRequest.findUnique({
      where: { id: command.withdrawalId },
      select: { id: true, status: true },
    });

    if (!w) throw new WithdrawalNotFoundError();
    if (w.status !== "PENDING") throw new WithdrawalInvalidStatusError();

    const updated = await this.prisma.withdrawalRequest.update({
      where: { id: w.id },
      data: { status: "AWAITING_PAYMENT" },
      select: { id: true, status: true },
    });

    return { id: updated.id, status: updated.status };
  }
}
