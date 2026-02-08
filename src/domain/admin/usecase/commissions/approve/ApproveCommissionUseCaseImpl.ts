import type { PrismaClient } from "@prisma/client";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import { CommissionNotFoundError } from "@/domain/admin/errors/AdminPaymentsErrors";
import type {
  ApproveCommissionCommand,
  ApproveCommissionResult,
  ApproveCommissionUseCase,
} from "./ApproveCommissionUseCase";

export class ApproveCommissionUseCaseImpl implements ApproveCommissionUseCase {
  constructor(private readonly prisma: PrismaClient) {}

  async execute(
    command: ApproveCommissionCommand
  ): Promise<ApproveCommissionResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const commission = await this.prisma.commission.findUnique({
      where: { id: command.commissionId },
      select: {
        id: true,
        status: true,
        value: true,
        affiliateId: true,
        leadId: true,
      },
    });

    if (!commission) throw new CommissionNotFoundError();

    await this.prisma.$transaction(async (tx) => {
      // aprova a comissão
      await tx.commission.update({
        where: { id: commission.id },
        data: {
          status: "APPROVED",
          approvedAt: new Date(),
          approvedBy: command.adminUserId,
        },
      });

      // credita saldo no afiliado
      await tx.affiliateProfile.update({
        where: { id: commission.affiliateId },
        data: {
          balance: { increment: commission.value },
          approvedLeads: { increment: 1 },
        },
      });

      // marca lead como comissionado (UI)
      await tx.lead.update({
        where: { id: commission.leadId },
        data: { commissioned: true },
      });
    });

    return { commissionId: command.commissionId };
  }
}
