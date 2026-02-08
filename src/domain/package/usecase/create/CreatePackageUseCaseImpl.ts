import crypto from "node:crypto";

import { Package } from "@/domain/package/model/Package";
import type { PackageRepository } from "@/domain/package/repository/PackageRepository";
import { PackageNameAlreadyExistsError } from "@/domain/package/errors/PackageErrors";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import type {
  CreatePackageCommand,
  CreatePackageResult,
  CreatePackageUseCase,
} from "./CreatePackageUseCase";

function parseMoneyToCents(value: string): number {
  if (typeof value !== "string") return NaN;

  const normalized = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return NaN;

  return Math.round(Number(normalized) * 100);
}

export class CreatePackageUseCaseImpl implements CreatePackageUseCase {
  constructor(private readonly packageRepository: PackageRepository) {}

  async execute(command: CreatePackageCommand): Promise<CreatePackageResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const existing = await this.packageRepository.findByName(command.name);
    if (existing) {
      throw new PackageNameAlreadyExistsError(command.name);
    }

    const priceCents = parseMoneyToCents(command.price);

    const pkg = Package.create({
      id: crypto.randomUUID(),
      name: command.name,
      leads: command.leads,
      bonus: command.bonus,
      totalLeads: command.leads + command.bonus,
      priceCents,
      order: command.order,
      active: command.active,
      highlight: command.highlight,
    });

    await this.packageRepository.create(pkg);

    return { id: pkg.id };
  }
}
