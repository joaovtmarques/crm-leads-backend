import type { Request, Response } from "express";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import type { PrismaCommissionRepository } from "@/infra/repositories/PrismaCommissionRepository";
import type { PrismaWithdrawalRequestRepository } from "@/infra/repositories/PrismaWithdrawalRequestRepository";
import type { ApproveCommissionUseCase } from "@/domain/admin/usecase/commissions/approve/ApproveCommissionUseCase";
import { CommissionNotFoundError } from "@/domain/admin/errors/AdminPaymentsErrors";
import type { ApproveWithdrawalUseCase } from "@/domain/admin/usecase/withdrawals/approve/ApproveWithdrawalUseCase";
import type { PayWithdrawalUseCase } from "@/domain/admin/usecase/withdrawals/pay/PayWithdrawalUseCase";
import type { RejectWithdrawalUseCase } from "@/domain/admin/usecase/withdrawals/reject/RejectWithdrawalUseCase";

import {
  WithdrawalNotFoundError,
  WithdrawalInvalidStatusError,
  InsufficientAffiliateBalanceError,
  UnauthorizedWithdrawalActionError,
} from "@/domain/affiliate/errors/WithdrawalErrors";

export class AdminPaymentsController {
  constructor(
    private readonly commissionRepo: PrismaCommissionRepository,
    private readonly withdrawalRepo: PrismaWithdrawalRequestRepository,
    private readonly approveCommissionUseCase: ApproveCommissionUseCase,
    private readonly approveWithdrawalUseCase: ApproveWithdrawalUseCase,
    private readonly payWithdrawalUseCase: PayWithdrawalUseCase,
    private readonly rejectWithdrawalUseCase: RejectWithdrawalUseCase
  ) {}

  listCommissions = async (req: Request, res: Response) => {
    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;
    const status = req.query.status ? String(req.query.status) : undefined;

    const result = await this.commissionRepo.list({
      status: status as any,
      page,
      pageSize,
    });

    return res.status(200).json({ items: result.rows, total: result.total });
  };

  approveCommission = async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;
      const idParam = req.params.id;

      if (Array.isArray(idParam) || !idParam) {
        return res.status(400).json({ message: "ID de comissão inválido." });
      }

      const commissionId = idParam;

      const result = await this.approveCommissionUseCase.execute({
        requesterRole: user.role,
        adminUserId: user.id,
        commissionId,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }
      if (err instanceof CommissionNotFoundError) {
        return res.status(404).json({ message: err.message });
      }
      return res
        .status(500)
        .json({ message: "Erro interno ao aprovar comissão." });
    }
  };

  listWithdrawals = async (req: Request, res: Response) => {
    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;
    const status = req.query.status ? String(req.query.status) : undefined;

    const result = await this.withdrawalRepo.list({
      status: status as any,
      page,
      pageSize,
    });

    return res.status(200).json({ items: result.rows, total: result.total });
  };

  approveWithdrawal = async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;

      const idParam = req.params.id;

      if (Array.isArray(idParam) || !idParam) {
        return res.status(400).json({ message: "ID de retirada inválido." });
      }

      const withdrawalId = idParam;

      const result = await this.approveWithdrawalUseCase.execute({
        requesterRole: user.role,
        withdrawalId,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      if (err instanceof UnauthorizedWithdrawalActionError) {
        return res.status(403).json({ message: err.message, code: err.code });
      }

      if (err instanceof WithdrawalNotFoundError) {
        return res.status(404).json({ message: err.message, code: err.code });
      }
      if (err instanceof WithdrawalInvalidStatusError) {
        return res.status(400).json({ message: err.message, code: err.code });
      }
      return res
        .status(500)
        .json({ message: "Erro interno ao aprovar retirada." });
    }
  };

  payWithdrawal = async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;

      const idParam = req.params.id;

      if (Array.isArray(idParam) || !idParam) {
        return res.status(400).json({ message: "ID de retirada inválido." });
      }

      const withdrawalId = idParam;

      const result = await this.approveWithdrawalUseCase.execute({
        requesterRole: user.role,
        withdrawalId,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      if (err instanceof UnauthorizedWithdrawalActionError) {
        return res.status(403).json({ message: err.message, code: err.code });
      }

      if (err instanceof WithdrawalNotFoundError) {
        return res.status(404).json({ message: err.message, code: err.code });
      }
      if (
        err instanceof WithdrawalInvalidStatusError ||
        err instanceof InsufficientAffiliateBalanceError
      ) {
        return res.status(400).json({ message: err.message, code: err.code });
      }
      return res
        .status(500)
        .json({ message: "Erro interno ao pagar retirada." });
    }
  };

  rejectWithdrawal = async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;

      const idParam = req.params.id;

      if (Array.isArray(idParam) || !idParam) {
        return res.status(400).json({ message: "ID de retirada inválido." });
      }

      const withdrawalId = idParam;

      const result = await this.approveWithdrawalUseCase.execute({
        requesterRole: user.role,
        withdrawalId,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      if (err instanceof UnauthorizedWithdrawalActionError) {
        return res.status(403).json({ message: err.message, code: err.code });
      }

      if (err instanceof WithdrawalNotFoundError) {
        return res.status(404).json({ message: err.message, code: err.code });
      }
      if (err instanceof WithdrawalInvalidStatusError) {
        return res.status(400).json({ message: err.message, code: err.code });
      }
      return res
        .status(500)
        .json({ message: "Erro interno ao rejeitar retirada." });
    }
  };
}
