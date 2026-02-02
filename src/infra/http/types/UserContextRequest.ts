import type { Request } from "express";
import type { User } from "@/domain/user/model/User";

export interface UserContextRequest extends Request {
  currentUser?: User;
}
