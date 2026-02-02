/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../types/AuthRequest";
import type { UserRepository } from "@/domain/user/repository/UserRepository";

export function createUserContextMiddleware(userRepository: UserRepository) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user?.id) {
        return res.status(401).json({
          code: "UNAUTHORIZED",
          message: "Usuário não autenticado.",
        });
      }

      const user = await userRepository.findById(req.user.id);

      if (!user || !user.active) {
        return res.status(401).json({
          code: "UNAUTHORIZED",
          message: "Usuário inválido ou inativo.",
        });
      }

      (req as any).currentUser = user;

      return next();
    } catch {
      return res.status(500).json({
        message: "Erro interno do servidor.",
      });
    }
  };
}
