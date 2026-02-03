import { Router } from "express";
import type { UserContextRequest } from "../types/UserContextRequest";
import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";
import { CreateUserUseCaseImpl } from "@/domain/user/usecase/create/CreateUserUseCaseImpl";
import { UserController } from "../controllers/UserController";

const router = Router();

const userRepository = new PrismaUserRepository(prisma);
const userContext = createUserContextMiddleware(userRepository);

router.get(
  "/me",
  authMiddleware,
  userContext,
  (req: UserContextRequest, res) => {
    const user = req.currentUser!;

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
      credits: user.credits,
    });
  }
);

router.post("/", async (req, res) => {
  const userRepository = new PrismaUserRepository(prisma);
  const createUserUseCase = new CreateUserUseCaseImpl(userRepository);
  const controller = new UserController(createUserUseCase);

  return controller.create(req, res);
});

export { router as userRouter };
