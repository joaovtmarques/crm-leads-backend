import type { PackageRepository } from "../../repository/PackageRepository";
import { Package } from "../../model/Package";

export class InMemoryPackageRepository implements PackageRepository {
  private items: Package[] = [];

  async create(pkg: Package): Promise<void> {
    this.items.push(pkg);
  }

  async save(pkg: Package): Promise<void> {
    const index = this.items.findIndex((p) => p.id === pkg.id);
    if (index >= 0) {
      this.items[index] = pkg;
    }
  }

  async findById(id: string): Promise<Package | null> {
    return this.items.find((p) => p.id === id) ?? null;
  }

  async findByName(name: string): Promise<Package | null> {
    return this.items.find((p) => p.toJSON().name === name) ?? null;
  }

  async findActive(): Promise<Package[]> {
    return this.items.filter((p) => p.toJSON().active);
  }

  async findAll(): Promise<Package[]> {
    return this.items;
  }
}
