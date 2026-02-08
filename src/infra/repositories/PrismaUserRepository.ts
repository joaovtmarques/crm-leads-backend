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

  async list(params: {
    role?: string;
    active?: boolean;
    q?: string;
    page: number;
    pageSize: number;
  }): Promise<{ total: number; rows: any[] }> {
    const page = Math.max(1, params.page);
    const pageSize = Math.min(100, Math.max(1, params.pageSize));
    const skip = (page - 1) * pageSize;

    const where: any = {};

    if (params.role) where.role = params.role;
    if (typeof params.active === "boolean") where.active = params.active;

    if (params.q && params.q.trim().length > 0) {
      const q = params.q.trim();
      where.OR = [
        { name: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
      ];
    }

    const [total, rows] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: pageSize,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          active: true,
          credits: true,
          createdAt: true,
        },
      }),
    ]);

    return { total, rows };
  }

  async updateActive(id: string, active: boolean): Promise<any> {
    return this.prisma.user.update({
      where: { id },
      data: { active },
      select: { id: true, active: true },
    });
  }
}
