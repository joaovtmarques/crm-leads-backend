import type { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/AuthRequest";
import type { UserRole } from "@/domain/user/enums/UserRole";

export function requireRole(roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        code: "FORBIDDEN",
        message: "Você não tem permissão para acessar este recurso.",
      });
    }

    return next();
  };
}
