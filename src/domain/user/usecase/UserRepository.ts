import type { User } from "../model/User";

export interface UserRepository {
  create(user: User): Promise<void>;
  save(user: User): Promise<void>;

  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;

  existsByEmail(email: string): Promise<boolean>;
}
