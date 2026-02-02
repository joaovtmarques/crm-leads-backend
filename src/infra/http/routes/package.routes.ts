import { ListPackagesUseCaseImpl } from "@/domain/package/usecase/list/ListPackagesUseCaseImpl";
import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaPackageRepository } from "@/infra/repositories/PrismaPackageRepository";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { Router } from "express";
import { PackageController } from "../controllers/PackageController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

const router = Router();

const packageRepository = new PrismaPackageRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);

const listPackagesUseCase = new ListPackagesUseCaseImpl(packageRepository);

const userContext = createUserContextMiddleware(userRepository);

const controller = new PackageController(listPackagesUseCase);

router.get("/", authMiddleware, userContext, controller.list);

export { router as packageRouter };
