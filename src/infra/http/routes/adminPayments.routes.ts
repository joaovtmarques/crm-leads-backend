import { Router } from "express";
import { prisma } from "@/infra/prisma/prismaClient";
import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";
import { createUserContextMiddleware } from "@/infra/http/middlewares/userContextMiddleware";
import { requireRole } from "@/infra/http/middlewares/requireRole";
import { UserRole } from "@/domain/user/enums/UserRole";

import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { PrismaCommissionRepository } from "@/infra/repositories/PrismaCommissionRepository";
import { PrismaWithdrawalRequestRepository } from "@/infra/repositories/PrismaWithdrawalRequestRepository";
import { ApproveCommissionUseCaseImpl } from "@/domain/admin/usecase/commissions/approve/ApproveCommissionUseCaseImpl";
import { AdminPaymentsController } from "@/infra/http/controllers/AdminPaymentsController";

export function adminPaymentsRouter() {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const commissionRepo = new PrismaCommissionRepository(prisma);
  const withdrawalRepo = new PrismaWithdrawalRequestRepository(prisma);
  const approveCommissionUseCase = new ApproveCommissionUseCaseImpl(prisma);

  const controller = new AdminPaymentsController(
    commissionRepo,
    withdrawalRepo,
    approveCommissionUseCase
  );

  router.use(authMiddleware, createUserContextMiddleware(userRepo));
  router.use(requireRole([UserRole.ADMIN]));

  router.get("/commissions", controller.listCommissions);
  router.patch("/commissions/:id/approve", controller.approveCommission);

  return router;
}
