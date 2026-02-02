import express from "express";
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../types/AuthRequest";
import { authMiddleware } from "../middlewares/authMiddleware";

export function createTestApp() {
  const app = express();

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
