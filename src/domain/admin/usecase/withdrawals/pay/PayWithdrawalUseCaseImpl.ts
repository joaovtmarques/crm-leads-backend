import type { PrismaClient } from "@prisma/client";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import {
  AffiliateProfileNotFoundError,
  InsufficientAffiliateBalanceError,
  WithdrawalInvalidStatusError,
  WithdrawalNotFoundError,
} from "@/domain/affiliate/errors/WithdrawalErrors";
import type {
  PayWithdrawalCommand,
  PayWithdrawalResult,
  PayWithdrawalUseCase,
} from "./PayWithdrawalUseCase";

function decimalToCents(value: any): number {
  const n = Number(value?.toString?.() ?? value);
  return Math.round(n * 100);
}

function centsToDecimalString(cents: number): string {
  return (cents / 100).toFixed(2);
}

export class PayWithdrawalUseCaseImpl implements PayWithdrawalUseCase {
  constructor(private readonly prisma: PrismaClient) {}

  async execute(command: PayWithdrawalCommand): Promise<PayWithdrawalResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const withdrawal = await this.prisma.withdrawalRequest.findUnique({
      where: { id: command.withdrawalId },
      select: { id: true, status: true, affiliateId: true, amount: true },
    });

    if (!withdrawal) throw new WithdrawalNotFoundError();
    if (withdrawal.status !== "AWAITING_PAYMENT")
      throw new WithdrawalInvalidStatusError();

    const affiliate = await this.prisma.affiliateProfile.findUnique({
      where: { id: withdrawal.affiliateId },
      select: { id: true, balance: true },
    });

    if (!affiliate) throw new AffiliateProfileNotFoundError();

    const balanceCents = decimalToCents(affiliate.balance);
    const amountCents = decimalToCents(withdrawal.amount);

    if (balanceCents < amountCents) {
      throw new InsufficientAffiliateBalanceError();
    }

    // ✅ transação: debita saldo e marca retirada como PAID
    const [, updated] = await this.prisma.$transaction([
      this.prisma.affiliateProfile.update({
        where: { id: affiliate.id },
        data: { balance: centsToDecimalString(balanceCents - amountCents) },
      }),
      this.prisma.withdrawalRequest.update({
        where: { id: withdrawal.id },
        data: { status: "PAID" },
        select: { id: true, status: true },
      }),
    ]);

    return { id: updated.id, status: updated.status };
  }
}
