import { Router } from "express";

import { prisma } from "@/infra/prisma/prismaClient";
import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";
import { createUserContextMiddleware } from "@/infra/http/middlewares/userContextMiddleware";
import { requireRole } from "@/infra/http/middlewares/requireRole";

import { UserRole } from "@/domain/user/enums/UserRole";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { PrismaAffiliateProfileRepository } from "@/infra/repositories/PrismaAffiliateProfileRepository";
import { PrismaWithdrawalRequestRepository } from "@/infra/repositories/PrismaWithdrawalRequestRepository";

import { CreateWithdrawalUseCaseImpl } from "@/domain/affiliate/usecase/withdrawals/create/CreateWithdrawalUseCaseImpl";
import { WithdrawalController } from "@/infra/http/controllers/WithdrawalController";
import { AffiliateProfileNotFoundError } from "@/domain/affiliate/errors/WithdrawalErrors";

export function withdrawalRouter() {
  const router = Router();

  const userRepository = new PrismaUserRepository(prisma);
  const affiliateProfileRepository = new PrismaAffiliateProfileRepository(
    prisma
  );
  const withdrawalRequestRepository = new PrismaWithdrawalRequestRepository(
    prisma
  );

  const createWithdrawalUseCase = new CreateWithdrawalUseCaseImpl(
    affiliateProfileRepository,
    withdrawalRequestRepository
  );

  const controller = new WithdrawalController(
    createWithdrawalUseCase,
    withdrawalRequestRepository
  );

  router.use(authMiddleware, createUserContextMiddleware(userRepository));
  router.use(requireRole([UserRole.AFFILIATE]));

  router.post("/", controller.create);

  router.get(
    "/me",
    async (req: any, res, next) => {
      try {
        const currentUser = req.currentUser;

        const affiliate = await affiliateProfileRepository.findByUserId(
          currentUser.id
        );
        if (!affiliate) throw new AffiliateProfileNotFoundError();

        req.affiliateId = affiliate.toJSON().id;
        return next();
      } catch (err: any) {
        if (err instanceof AffiliateProfileNotFoundError) {
          return res.status(404).json({ code: err.code, message: err.message });
        }
        return res.status(500).json({ message: "Erro interno do servidor." });
      }
    },
    controller.listMy
  );

  return router;
}
