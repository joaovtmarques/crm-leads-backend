import { User } from "../../model/User";
import type { UserRepository } from "../../repository/UserRepository";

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

  async list(params: {
    role?: string;
    active?: boolean;
    q?: string;
    page: number;
    pageSize: number;
  }): Promise<{ total: number; rows: any[] }> {
    const { page, pageSize, q, role, active } = params;
    let filtered = this.items;

    if (q) {
      filtered = filtered.filter((user) =>
        user.email.toLowerCase().includes(q.toLowerCase())
      );
    }

    if (role !== undefined) {
      filtered = filtered.filter((user) => user.role === role);
    }

    if (active !== undefined) {
      filtered = filtered.filter((user) => user.active === active);
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    const rows = filtered.slice(start, start + pageSize);

    return { total, rows };
  }

  async updateActive(id: string, active: boolean): Promise<any> {
    const user = await this.findById(id);
    if (user) {
      const updatedUser = { ...user, active } as User;
      await this.save(updatedUser);
    }
  }
}
