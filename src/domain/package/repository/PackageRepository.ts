import { Package } from "../model/Package";

export interface PackageRepository {
  create(pkg: Package): Promise<void>;
  save(pkg: Package): Promise<void>;

  findById(id: string): Promise<Package | null>;
  findByName(name: string): Promise<Package | null>;
  findActive(): Promise<Package[]>;
  findAll(): Promise<Package[]>;
}
