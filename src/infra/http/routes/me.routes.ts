import { Router } from "express";

import { prisma } from "@/infra/prisma/prismaClient";

import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";

import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { PrismaUserCreditsRepository } from "@/infra/repositories/PrismaUserCreditsRepository";
import { PrismaConsultantProfileRepository } from "@/infra/repositories/PrismaConsultantProfileRepository";
import { PrismaLeadRequestRepository } from "@/infra/repositories/PrismaLeadRequestRepository";
import { PrismaLeadRepository } from "@/infra/repositories/PrismaLeadRepository";

import { GetMyDashboardUseCaseImpl } from "@/domain/me/usecase/dashboard/GetMyDashboardUseCaseImpl";
import { MeController } from "@/infra/http/controllers/MeController";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

export function meRouter() {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const userCreditsRepo = new PrismaUserCreditsRepository(prisma);
  const consultantProfileRepo = new PrismaConsultantProfileRepository(prisma);
  const leadRequestRepo = new PrismaLeadRequestRepository(prisma);
  const leadRepo = new PrismaLeadRepository(prisma);

  const getMyDashboardUseCase = new GetMyDashboardUseCaseImpl(
    userCreditsRepo,
    consultantProfileRepo,
    leadRequestRepo,
    leadRepo
  );

  const controller = new MeController(getMyDashboardUseCase);

  router.use(authMiddleware);
  router.use(createUserContextMiddleware(userRepo));

  router.get("/dashboard", controller.dashboard);

  return router;
}
