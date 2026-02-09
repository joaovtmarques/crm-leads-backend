import type { PrismaClient } from "@prisma/client";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import {
  WithdrawalInvalidStatusError,
  WithdrawalNotFoundError,
} from "@/domain/affiliate/errors/WithdrawalErrors";

import type {
  RejectWithdrawalCommand,
  RejectWithdrawalResult,
  RejectWithdrawalUseCase,
} from "./RejectWithdrawalUseCase";

export class RejectWithdrawalUseCaseImpl implements RejectWithdrawalUseCase {
  constructor(private readonly prisma: PrismaClient) {}

  async execute(
    command: RejectWithdrawalCommand
  ): Promise<RejectWithdrawalResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const w = await this.prisma.withdrawalRequest.findUnique({
      where: { id: command.withdrawalId },
      select: { id: true, status: true },
    });

    if (!w) throw new WithdrawalNotFoundError();

    // rejeita apenas se ainda não estiver PAID
    if (w.status === "PAID") throw new WithdrawalInvalidStatusError();

    const updated = await this.prisma.withdrawalRequest.update({
      where: { id: w.id },
      data: { status: "REJECTED" },
      select: { id: true, status: true },
    });

    return { id: updated.id, status: updated.status };
  }
}
