import { ListPackagesUseCaseImpl } from "@/domain/package/usecase/list/ListPackagesUseCaseImpl";
import { CreatePackageUseCaseImpl } from "@/domain/package/usecase/create/CreatePackageUseCaseImpl";
import { UpdatePackageUseCaseImpl } from "@/domain/package/usecase/update/UpdatePackageUseCaseImpl";

import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaPackageRepository } from "@/infra/repositories/PrismaPackageRepository";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";

import { Router } from "express";

import { PackageController } from "../controllers/PackageController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";
import { requireRole } from "../middlewares/requireRole";

import type { ListPackagesUseCase } from "@/domain/package/usecase/list/ListPackagesUseCase";
import type { CreatePackageUseCase } from "@/domain/package/usecase/create/CreatePackageUseCase";
import type { UpdatePackageUseCase } from "@/domain/package/usecase/update/UpdatePackageUseCase";
import type { UserRepository } from "@/domain/user/repository/UserRepository";
import { UserRole } from "@/domain/user/enums/UserRole";

type CreatePackageRouterDeps = {
  listPackagesUseCase: ListPackagesUseCase;
  createPackageUseCase: CreatePackageUseCase;
  updatePackageUseCase: UpdatePackageUseCase;
  userRepository: UserRepository;
};

export function createPackageRouter(deps: CreatePackageRouterDeps): Router {
  const router = Router();

  const userContext = createUserContextMiddleware(deps.userRepository);
  const controller = new PackageController(
    deps.listPackagesUseCase,
    deps.createPackageUseCase,
    deps.updatePackageUseCase
  );

  router.use(authMiddleware, userContext);

  router.get("/", controller.list);

  router.post("/", requireRole([UserRole.ADMIN]), controller.create);
  router.patch("/:id", requireRole([UserRole.ADMIN]), controller.update);

  return router;
}

const packageRepository = new PrismaPackageRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);

const listPackagesUseCase = new ListPackagesUseCaseImpl(packageRepository);
const createPackageUseCase = new CreatePackageUseCaseImpl(packageRepository);
const updatePackageUseCase = new UpdatePackageUseCaseImpl(packageRepository);

export const packageRouter = createPackageRouter({
  listPackagesUseCase,
  createPackageUseCase,
  updatePackageUseCase,
  userRepository,
});
