import type { User } from "../model/User";

export interface UserRepository {
  create(user: User): Promise<void>;
  save(user: User): Promise<void>;

  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;

  existsByEmail(email: string): Promise<boolean>;

  list(params: {
    role?: string;
    active?: boolean;
    q?: string;
    page: number;
    pageSize: number;
  }): Promise<{ total: number; rows: any[] }>;

  updateActive(id: string, active: boolean): Promise<any>;
}
