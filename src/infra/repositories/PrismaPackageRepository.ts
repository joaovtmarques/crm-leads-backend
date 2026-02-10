import { PrismaClient } from "@prisma/client";
import { Package } from "@/domain/package/model/Package";
import type { PackageRepository } from "@/domain/package/repository/PackageRepository";

export class PrismaPackageRepository implements PackageRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(pkg: Package): Promise<void> {
    const data = pkg.toJSON();

    await this.prisma.package.create({
      data: {
        id: data.id,
        name: data.name,
        leads: data.leads,
        bonus: data.bonus,
        totalLeads: data.totalLeads,
        price: data.priceCents / 100,
        order: data.order,
        active: data.active,
        highlight: data.highlight,
        createdAt: data.createdAt,
      },
    });
  }

  async save(pkg: Package): Promise<void> {
    const data = pkg.toJSON();

    await this.prisma.package.update({
      where: { id: data.id },
      data: {
        name: data.name,
        leads: data.leads,
        bonus: data.bonus,
        totalLeads: data.totalLeads,
        price: data.priceCents / 100,
        order: data.order,
        active: data.active,
        highlight: data.highlight,
      },
    });
  }

  async findById(id: string): Promise<Package | null> {
    const record = await this.prisma.package.findUnique({
      where: { id },
    });

    if (!record) return null;

    return Package.create({
      id: record.id,
      name: record.name,
      leads: record.leads,
      bonus: record.bonus,
      totalLeads: record.totalLeads,
      priceCents: Math.round(Number(record.price) * 100),
      order: record.order,
      active: record.active,
      highlight: record.highlight,
      createdAt: record.createdAt,
    });
  }

  async findByName(name: string): Promise<Package | null> {
    const record = await this.prisma.package.findUnique({
      where: { name },
    });

    if (!record) return null;

    return Package.create({
      id: record.id,
      name: record.name,
      leads: record.leads,
      bonus: record.bonus,
      totalLeads: record.totalLeads,
      priceCents: Math.round(Number(record.price) * 100),
      order: record.order,
      active: record.active,
      highlight: record.highlight,
      createdAt: record.createdAt,
    });
  }

  async findActive(): Promise<Package[]> {
    const records = await this.prisma.package.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    });

    return records.map((record) =>
      Package.create({
        id: record.id,
        name: record.name,
        leads: record.leads,
        bonus: record.bonus,
        totalLeads: record.totalLeads,
        priceCents: Math.round(Number(record.price) * 100),
        order: record.order,
        active: record.active,
        highlight: record.highlight,
        createdAt: record.createdAt,
      })
    );
  }

  async findAll(): Promise<Package[]> {
    const records = await this.prisma.package.findMany({
      orderBy: { order: "asc" },
    });

    return records.map((record) =>
      Package.create({
        id: record.id,
        name: record.name,
        leads: record.leads,
        bonus: record.bonus,
        totalLeads: record.totalLeads,
        priceCents: Math.round(Number(record.price) * 100),
        order: record.order,
        active: record.active,
        highlight: record.highlight,
        createdAt: record.createdAt,
      })
    );
  }
}
