import type { UserRole } from "../../model/User";

export type CreateUserCommand = {
  name: string;
  email: string;
  password: string;
  phone: string;
  cpf?: string | null;
  company?: string | null;
  role: UserRole;
  initialCredits?: number;
};
