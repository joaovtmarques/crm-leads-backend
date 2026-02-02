import type { Request } from "express";
import type { UserRole } from "@/domain/user/enums/UserRole";

export type AuthUser = {
  id: string;
  role: UserRole;
};

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}
