import { Router } from "express";
import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";
import { createUserContextMiddleware } from "@/infra/http/middlewares/userContextMiddleware";
import { requireRole } from "@/infra/http/middlewares/requireRole";

import { prisma } from "@/infra/prisma/prismaClient";
import { ListLeadsUseCaseImpl } from "@/domain/lead/usecase/list/ListLeadsUseCaseImpl";
import { LeadController } from "@/infra/http/controllers/LeadController";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { PrismaLeadRepository } from "@/infra/repositories/PrismaLeadRepository";
import { UserRole } from "@/domain/user/enums/UserRole";
import { ListMyLeadsUseCaseImpl } from "@/domain/lead/usecase/listMy/ListMyLeadsUseCaseImpl";

export const leadRouter = () => {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const leadRepo = new PrismaLeadRepository(prisma);

  const listLeadsUseCase = new ListLeadsUseCaseImpl(leadRepo);
  const listMyLeadsUseCase = new ListMyLeadsUseCaseImpl(leadRepo);
  const leadController = new LeadController(
    listLeadsUseCase,
    listMyLeadsUseCase
  );

  router.use(authMiddleware, createUserContextMiddleware(userRepo));

  router.get(
    "/",
    requireRole([UserRole.ADMIN, UserRole.CONSULTANT]),
    leadController.index
  );

  router.get("/me", requireRole([UserRole.CONSULTANT]), leadController.me);

  return router;
};
