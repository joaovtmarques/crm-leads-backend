import type { UserRole } from "../../model/User";

export type CreateUserResult = {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf?: string | null;
  company?: string | null;
  role: UserRole;
  active: boolean;
  credits: number;
  createdAt: Date;
};
