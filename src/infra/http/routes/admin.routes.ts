import { Router } from "express";

import { prisma } from "@/infra/prisma/prismaClient";

import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";

import { PrismaAdminDashboardRepository } from "@/infra/repositories/PrismaAdminDashboardRepository";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";

import { GetAdminDashboardUseCaseImpl } from "@/domain/admin/usecase/dashboard/GetAdminDashboardUseCaseImpl";
import { AdminController } from "@/infra/http/controllers/AdminController";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";
import { adminPaymentsRouter } from "./adminPayments.routes";

export function adminRouter() {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const adminDashboardRepo = new PrismaAdminDashboardRepository(prisma);

  const getAdminDashboardUseCase = new GetAdminDashboardUseCaseImpl(
    adminDashboardRepo
  );
  const controller = new AdminController(getAdminDashboardUseCase);

  router.use(authMiddleware);
  router.use(createUserContextMiddleware(userRepo));

  router.get("/dashboard", controller.dashboard);
  router.use("/payments", adminPaymentsRouter());

  return router;
}
