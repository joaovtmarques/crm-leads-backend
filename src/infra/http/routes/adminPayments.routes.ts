import { Router } from "express";
import { prisma } from "@/infra/prisma/prismaClient";
import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";
import { createUserContextMiddleware } from "@/infra/http/middlewares/userContextMiddleware";
import { requireRole } from "@/infra/http/middlewares/requireRole";
import { UserRole } from "@/domain/user/enums/UserRole";

import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { PrismaCommissionRepository } from "@/infra/repositories/PrismaCommissionRepository";
import { PrismaWithdrawalRequestRepository } from "@/infra/repositories/PrismaWithdrawalRequestRepository";
// import { PrismaAffiliateProfileRepository } from "@/infra/repositories/PrismaAffiliateProfileRepository";

import { ApproveCommissionUseCaseImpl } from "@/domain/admin/usecase/commissions/approve/ApproveCommissionUseCaseImpl";

import { ApproveWithdrawalUseCaseImpl } from "@/domain/admin/usecase/withdrawals/approve/ApproveWithdrawalUseCaseImpl";
import { PayWithdrawalUseCaseImpl } from "@/domain/admin/usecase/withdrawals/pay/PayWithdrawalUseCaseImpl";
import { RejectWithdrawalUseCaseImpl } from "@/domain/admin/usecase/withdrawals/reject/RejectWithdrawalUseCaseImpl";

import { AdminPaymentsController } from "@/infra/http/controllers/AdminPaymentsController";

export function adminPaymentsRouter() {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);

  const commissionRepo = new PrismaCommissionRepository(prisma);

  const withdrawalRepo = new PrismaWithdrawalRequestRepository(prisma);
  // const affiliateRepo = new PrismaAffiliateProfileRepository(prisma);

  const approveCommissionUseCase = new ApproveCommissionUseCaseImpl(prisma);

  const approveWithdrawalUseCase = new ApproveWithdrawalUseCaseImpl(prisma);
  const payWithdrawalUseCase = new PayWithdrawalUseCaseImpl(prisma);
  const rejectWithdrawalUseCase = new RejectWithdrawalUseCaseImpl(prisma);

  const controller = new AdminPaymentsController(
    commissionRepo,
    withdrawalRepo,
    approveCommissionUseCase,
    approveWithdrawalUseCase,
    payWithdrawalUseCase,
    rejectWithdrawalUseCase
  );

  router.use(authMiddleware, createUserContextMiddleware(userRepo));
  router.use(requireRole([UserRole.ADMIN]));

  router.get("/commissions", controller.listCommissions);
  router.patch("/commissions/:id/approve", controller.approveCommission);

  // ✅ withdrawals admin
  router.get("/withdrawals", controller.listWithdrawals);
  router.patch("/withdrawals/:id/approve", controller.approveWithdrawal);
  router.patch("/withdrawals/:id/pay", controller.payWithdrawal);
  router.patch("/withdrawals/:id/reject", controller.rejectWithdrawal);

  return router;
}
