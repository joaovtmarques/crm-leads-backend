import { Router } from "express";

import { prisma } from "@/infra/prisma/prismaClient";
import { authMiddleware } from "@/infra/http/middlewares/authMiddleware";

import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { PrismaAffiliateProfileRepository } from "@/infra/repositories/PrismaAffiliateProfileRepository";

import { ListAffiliatesUseCaseImpl } from "@/domain/affiliate/usecase/list/ListAffiliatesUseCaseImpl";
import { AffiliateController } from "@/infra/http/controllers/AffiliateController";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

export function affiliateRouter() {
  const router = Router();

  const userRepo = new PrismaUserRepository(prisma);
  const affiliateProfileRepo = new PrismaAffiliateProfileRepository(prisma);

  const listAffiliatesUseCase = new ListAffiliatesUseCaseImpl(
    affiliateProfileRepo
  );
  const controller = new AffiliateController(listAffiliatesUseCase);

  router.use(authMiddleware);
  router.use(createUserContextMiddleware(userRepo));

  router.get("/", controller.list);

  return router;
}
