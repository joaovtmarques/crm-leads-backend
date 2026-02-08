import { Router } from "express";

import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { CreateUserUseCaseImpl } from "@/domain/user/usecase/create/CreateUserUseCaseImpl";
import { ListUsersUseCaseImpl } from "@/domain/user/usecase/list/ListUsersUseCaseImpl";
import { UpdateUserStatusUseCaseImpl } from "@/domain/user/usecase/status/UpdateUserStatusUseCaseImpl";

import { UserController } from "../controllers/UserController";

const router = Router();

const userRepository = new PrismaUserRepository(prisma);
const userContext = createUserContextMiddleware(userRepository);
const createUserUseCase = new CreateUserUseCaseImpl(userRepository);
const listUsersUseCase = new ListUsersUseCaseImpl(userRepository);
const updateUserStatusUseCase = new UpdateUserStatusUseCaseImpl(userRepository);

const controller = new UserController(
  createUserUseCase,
  listUsersUseCase,
  updateUserStatusUseCase
);

router.post("/", async (req, res) => {
  return controller.create(req, res);
});
router.get("/", authMiddleware, userContext, controller.list);
router.patch(
  "/:id/status",
  authMiddleware,
  createUserContextMiddleware(userRepository),
  controller.updateStatus
);

export { router as userRouter };
