import { Router } from "express";
import type { UserContextRequest } from "../types/UserContextRequest";
import { authMiddleware } from "../middlewares/authMiddleware";
import { createUserContextMiddleware } from "../middlewares/userContextMiddleware";

import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";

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

export { router as userRouter };
