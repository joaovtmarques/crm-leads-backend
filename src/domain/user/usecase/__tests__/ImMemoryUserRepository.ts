/* eslint-disable comma-dangle */
import { User } from "../../model/User";
import type { UserRepository } from "../UserRepository";

export class InMemoryUserRepository implements UserRepository {
  private items: User[] = [];

  async create(user: User): Promise<void> {
    this.items.push(user);
  }

  async save(user: User): Promise<void> {
    const index = this.items.findIndex((item) => item.id === user.id);
    if (index === -1) {
      this.items.push(user);
      return;
    }
    this.items[index] = user;
  }

  async findById(id: string): Promise<User | null> {
    const user = this.items.find((item) => item.id === id);
    return user ?? null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalized = email.trim().toLowerCase();
    const user = this.items.find(
      (item) => item.email.toLowerCase() === normalized
    );
    return user ?? null;
  }

  async existsByEmail(email: string): Promise<boolean> {
    const user = await this.findByEmail(email);
    return !!user;
  }

  getAll(): User[] {
    return [...this.items];
  }
}
