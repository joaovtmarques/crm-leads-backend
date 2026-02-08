/* eslint-disable @typescript-eslint/no-explicit-any */
import { Router } from "express";

import { prisma } from "@/infra/prisma/prismaClient";
import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";

import { CreateLeadRequestUseCaseImpl } from "@/domain/leadRequest/usecase/create/CreateLeadRequestUseCaseImpl";
import { ListMyLeadRequestsUseCaseImpl } from "@/domain/leadRequest/usecase/listMine/ListMyLeadRequestsUseCaseImpl";
import { ReviewLeadRequestUseCaseImpl } from "@/domain/leadRequest/usecase/review/ReviewLeadRequestUseCaseImpl";
import { ApproveLeadRequestUseCaseImpl } from "@/domain/leadRequest/usecase/approve/ApproveLeadRequestUseCaseImpl";
import { RejectLeadRequestUseCaseImpl } from "@/domain/leadRequest/usecase/reject/RejectLeadRequestUseCaseImpl";

import { LeadRequestController } from "@/infra/http/controllers/LeadRequestController";
import { PrismaLeadRepository } from "@/infra/repositories/PrismaLeadRepository";
import { PrismaLeadRequestRepository } from "@/infra/repositories/PrismaLeadRequestRepository";
import { PrismaPurchaseRepository } from "@/infra/repositories/PrismaPurchaseRepository";
import { PrismaUserCreditsRepository } from "@/infra/repositories/PrismaUserCreditsRepository";
import { PrismaConsultantProfileRepository } from "@/infra/repositories/PrismaConsultantProfileRepository";
import { ListLeadRequestsUseCaseImpl } from "@/domain/leadRequest/usecase/list/ListLeadRequestUseCaseImpl";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

function requireRole(allowed: string[]) {
  return (req: any, res: any, next: any) => {
    const role = req.user?.role as string | undefined;
    if (!role || !allowed.includes(role)) {
      return res.status(403).json({ message: "Ação não permitida." });
    }
    return next();
  };
}

export function leadRequestRouter() {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const leadRepo = new PrismaLeadRepository(prisma);
  const leadRequestRepo = new PrismaLeadRequestRepository(prisma);
  const purchaseRepo = new PrismaPurchaseRepository(prisma);
  const userCreditsRepo = new PrismaUserCreditsRepository(prisma);
  const consultantProfileRepo = new PrismaConsultantProfileRepository(prisma);

  const createLeadRequestUseCase = new CreateLeadRequestUseCaseImpl(
    leadRepo,
    leadRequestRepo,
    consultantProfileRepo
  );
  const listMineUseCase = new ListMyLeadRequestsUseCaseImpl(
    consultantProfileRepo,
    leadRequestRepo
  );
  const listAllUseCase = new ListLeadRequestsUseCaseImpl(leadRequestRepo);
  const reviewUseCase = new ReviewLeadRequestUseCaseImpl(leadRequestRepo);
  const approveUseCase = new ApproveLeadRequestUseCaseImpl(
    leadRequestRepo,
    leadRepo,
    purchaseRepo,
    userCreditsRepo,
    consultantProfileRepo
  );
  const rejectUseCase = new RejectLeadRequestUseCaseImpl(
    leadRequestRepo,
    leadRepo
  );

  const controller = new LeadRequestController(
    createLeadRequestUseCase,
    listMineUseCase,
    listAllUseCase,
    reviewUseCase,
    approveUseCase,
    rejectUseCase
  );

  router.use(authMiddleware, createUserContextMiddleware(userRepo));

  // CONSULTANT
  router.post("/", requireRole(["CONSULTANT"]), controller.create);
  router.get("/me", requireRole(["CONSULTANT"]), controller.listMine);

  // ADMIN
  router.get("/", requireRole(["ADMIN"]), controller.listAll);
  router.patch("/:id/review", requireRole(["ADMIN"]), controller.review);
  router.patch("/:id/approve", requireRole(["ADMIN"]), controller.approve);
  router.patch("/:id/reject", requireRole(["ADMIN"]), controller.reject);

  return router;
}
