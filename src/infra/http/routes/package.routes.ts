import { ListPackagesUseCaseImpl } from "@/domain/package/usecase/list/ListPackagesUseCaseImpl";
import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaPackageRepository } from "@/infra/repositories/PrismaPackageRepository";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { Router } from "express";
import { PackageController } from "../controllers/PackageController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";
import type { ListPackagesUseCase } from "@/domain/package/usecase/list/ListPackagesUseCase";
import type { UserRepository } from "@/domain/user/repository/UserRepository";

type CreatePackageRouterDeps = {
  listPackagesUseCase: ListPackagesUseCase;
  userRepository: UserRepository;
};

export function createPackageRouter(deps: CreatePackageRouterDeps): Router {
  const router = Router();

  const userContext = createUserContextMiddleware(deps.userRepository);
  const controller = new PackageController(deps.listPackagesUseCase);

  router.get("/", authMiddleware, userContext, controller.list);

  return router;
}

const packageRepository = new PrismaPackageRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);
const listPackagesUseCase = new ListPackagesUseCaseImpl(packageRepository);

export const packageRouter = createPackageRouter({
  listPackagesUseCase,
  userRepository,
});
