/* eslint-disable @typescript-eslint/no-unused-vars */
import type { Request, Response } from "express";
import type { CreateWithdrawalUseCase } from "@/domain/affiliate/usecase/withdrawals/create/CreateWithdrawalUseCase";
import type { WithdrawalRequestRepository } from "@/domain/affiliate/repository/WithdrawalRequestRepository";
import {
  AffiliateProfileNotFoundError,
  InsufficientAffiliateBalanceError,
  UnauthorizedWithdrawalActionError,
} from "@/domain/affiliate/errors/WithdrawalErrors";

export class WithdrawalController {
  constructor(
    private readonly createWithdrawalUseCase: CreateWithdrawalUseCase,
    private readonly withdrawalRequestRepository: WithdrawalRequestRepository
  ) {}

  create = async (req: Request, res: Response) => {
    try {
      const currentUser = (req as any).currentUser;

      const result = await this.createWithdrawalUseCase.execute({
        requesterRole: currentUser.role,
        userId: currentUser.id,
        amountCents: req.body.amountCents,
      });

      return res.status(201).json(result);
    } catch (err: any) {
      if (err instanceof UnauthorizedWithdrawalActionError) {
        return res.status(403).json({ code: err.code, message: err.message });
      }

      if (
        err instanceof AffiliateProfileNotFoundError ||
        err instanceof InsufficientAffiliateBalanceError
      ) {
        return res.status(400).json({ code: err.code, message: err.message });
      }

      return res.status(500).json({ message: "Erro interno do servidor." });
    }
  };

  listMy = async (req: Request, res: Response) => {
    const currentUser = (req as any).currentUser;

    // aqui depende do repo e do affiliateId.
    // Como você já tem AffiliateProfileRepository e isso é padrão no projeto,
    // a rota vai resolver affiliateId via PrismaAffiliateProfileRepository no usecase/rota.
    // (A implementação fica no routes pra composição, não aqui)
    const affiliateId = (req as any).affiliateId as string;

    const rows =
      await this.withdrawalRequestRepository.findByAffiliateId(affiliateId);

    return res.status(200).json({
      items: rows.map((w) => ({
        id: w.toJSON().id,
        affiliateId: w.toJSON().affiliateId,
        amountCents: w.toJSON().amountCents,
        status: w.toJSON().status,
        createdAt: w.toJSON().createdAt,
        updatedAt: w.toJSON().updatedAt,
      })),
    });
  };
}
