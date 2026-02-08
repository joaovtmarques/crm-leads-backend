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
import { CreateLeadUseCaseImpl } from "@/domain/lead/usecase/create/CreateLeadUseCaseImpl";

export const leadRouter = () => {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const leadRepo = new PrismaLeadRepository(prisma);

  const listLeadsUseCase = new ListLeadsUseCaseImpl(leadRepo);
  const listMyLeadsUseCase = new ListMyLeadsUseCaseImpl(leadRepo);
  const createLeadUseCase = new CreateLeadUseCaseImpl(leadRepo);

  const leadController = new LeadController(
    listLeadsUseCase,
    listMyLeadsUseCase,
    createLeadUseCase
  );

  router.use(authMiddleware, createUserContextMiddleware(userRepo));

  router.post("/", requireRole([UserRole.ADMIN]), leadController.create);

  router.get(
    "/",
    requireRole([UserRole.ADMIN, UserRole.CONSULTANT]),
    leadController.index
  );

  router.get("/me", requireRole([UserRole.CONSULTANT]), leadController.me);

  return router;
};
