import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { loginRateLimit, refreshRateLimit } from "../middlewares/rateLimit";

import { prisma } from "@/infra/prisma/prismaClient";
import { PrismaRefreshTokenRepository } from "@/infra/repositories/PrismaRefreshTokenRepository";
import { JwtTokenService } from "@/infra/auth/JwtTokenService";
import { LoginUseCaseImpl } from "@/domain/user/usecase/auth/LoginUseCaseImpl";
import { RefreshSessionUseCaseImpl } from "@/domain/user/usecase/auth/RefreshSessionUseCaseImpl";
import { LogoutUseCaseImpl } from "@/domain/user/usecase/auth/LogoutUseCaseImpl";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";

const authRouter = Router();

const tokenService = new JwtTokenService();
const refreshTokenRepository = new PrismaRefreshTokenRepository(prisma);
const userRepository = new PrismaUserRepository(prisma);

const loginUseCase = new LoginUseCaseImpl(
  userRepository,
  refreshTokenRepository,
  tokenService
);
const refreshUseCase = new RefreshSessionUseCaseImpl(
  userRepository,
  refreshTokenRepository,
  tokenService
);
const logoutUseCase = new LogoutUseCaseImpl(
  refreshTokenRepository,
  tokenService
);

const controller = new AuthController(
  loginUseCase,
  refreshUseCase,
  logoutUseCase
);

authRouter.post("/login", loginRateLimit, controller.login);
authRouter.post("/refresh", refreshRateLimit, controller.refresh);
authRouter.post("/logout", controller.logout);

export { authRouter };
