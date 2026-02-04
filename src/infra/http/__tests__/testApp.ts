/* eslint-disable @typescript-eslint/no-require-imports */
import jwt from "jsonwebtoken";
import type { Express } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import type { AuthenticatedRequest } from "../types/AuthRequest";

export function createTestApp(): Express {
  process.env.NODE_ENV = process.env.NODE_ENV ?? "test";
  process.env.FRONTEND_URL =
    process.env.FRONTEND_URL ?? "http://localhost:3000";

  process.env.JWT_ACCESS_SECRET =
    process.env.JWT_ACCESS_SECRET ?? "test_jwt_access_secret";

  process.env.MP_ACCESS_TOKEN = process.env.MP_ACCESS_TOKEN ?? "test_mp_token";

  const { app } = require("@/infra/http/app") as { app: Express };

  app.get("/protected", authMiddleware, (req: AuthenticatedRequest, res) => {
    res.status(200).json({
      userId: req.user!.id,
      role: req.user!.role,
    });
  });

  return app;
}

export function generateTestToken(payload: { sub: string; role: string }) {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET as string, {
    expiresIn: "15m",
  });
}
