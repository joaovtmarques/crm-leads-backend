import { UserRole } from "@/domain/user/enums/UserRole";
import { User } from "@/domain/user/model/User";
import type { UserRepository } from "@/domain/user/repository/UserRepository";
import { PrismaClient } from "@prisma/client";

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(user: User): Promise<void> {
    const data = user.toJSON();

    await this.prisma.user.create({
      data: {
        id: data.id,
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        cpf: data.cpf,
        company: data.company,
        role: data.role as UserRole,
        active: data.active,
        credits: data.credits,
        createdAt: data.createdAt,
      },
    });
  }

  async save(user: User): Promise<void> {
    const data = user.toJSON();

    await this.prisma.user.update({
      where: { id: data.id },
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
        cpf: data.cpf,
        company: data.company,
        role: data.role as UserRole,
        active: data.active,
        credits: data.credits,
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!record) return null;

    return User.create({
      id: record.id,
      name: record.name,
      email: record.email,
      password: record.password,
      phone: record.phone,
      cpf: record.cpf,
      company: record.company,
      role: record.role as UserRole,
      active: record.active,
      credits: record.credits,
      createdAt: record.createdAt,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!record) return null;

    return User.create({
      id: record.id,
      name: record.name,
      email: record.email,
      password: record.password,
      phone: record.phone,
      cpf: record.cpf,
      company: record.company,
      role: record.role as UserRole,
      active: record.active,
      credits: record.credits,
      createdAt: record.createdAt,
    });
  }

  async existsByEmail(email: string): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: { email },
    });

    return count > 0;
  }
}
