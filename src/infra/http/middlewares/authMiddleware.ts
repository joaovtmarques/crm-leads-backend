/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AuthenticatedRequest } from "../types/AuthRequest";

type JwtPayload = {
  sub: string;
  role: string;
};

export function authMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Response | void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      code: "UNAUTHORIZED",
      message: "Token de acesso não informado.",
    });
  }

  const [, token] = authHeader.split(" ");

  if (!token) {
    return res.status(401).json({
      code: "UNAUTHORIZED",
      message: "Token de acesso inválido.",
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET as string
    ) as JwtPayload;

    req.user = {
      id: decoded.sub,
      role: decoded.role as any,
    };

    return next();
  } catch {
    return res.status(401).json({
      code: "UNAUTHORIZED",
      message: "Token de acesso inválido ou expirado.",
    });
  }
}
