import { Package } from "@/domain/package/model/Package";
import type { PackageRepository } from "@/domain/package/repository/PackageRepository";
import {
  PackageNameAlreadyExistsError,
  PackageNotFoundError,
} from "@/domain/package/errors/PackageErrors";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import type {
  UpdatePackageCommand,
  UpdatePackageResult,
  UpdatePackageUseCase,
} from "./UpdatePackageUseCase";

function parseMoneyToCents(value: string): number {
  if (typeof value !== "string") return NaN;

  const normalized = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return NaN;

  return Math.round(Number(normalized) * 100);
}

export class UpdatePackageUseCaseImpl implements UpdatePackageUseCase {
  constructor(private readonly packageRepository: PackageRepository) {}

  async execute(command: UpdatePackageCommand): Promise<UpdatePackageResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const current = await this.packageRepository.findById(command.packageId);
    if (!current) {
      throw new PackageNotFoundError(command.packageId);
    }

    if (command.name !== undefined && command.name !== current.toJSON().name) {
      const existing = await this.packageRepository.findByName(command.name);
      if (existing && existing.id !== current.id) {
        throw new PackageNameAlreadyExistsError(command.name);
      }
    }

    const currentData = current.toJSON();

    const nextLeads = command.leads ?? currentData.leads;
    const nextBonus = command.bonus ?? currentData.bonus;
    const nextTotalLeads = nextLeads + nextBonus;

    const nextPriceCents =
      command.price !== undefined
        ? parseMoneyToCents(command.price)
        : currentData.priceCents;

    const next = Package.create({
      id: currentData.id,
      name: command.name ?? currentData.name,
      leads: nextLeads,
      bonus: nextBonus,
      totalLeads: nextTotalLeads,
      priceCents: nextPriceCents,
      order: command.order ?? currentData.order,
      active: command.active ?? currentData.active,
      highlight: command.highlight ?? currentData.highlight,
      createdAt: currentData.createdAt,
    });

    await this.packageRepository.save(next);

    return { id: next.id };
  }
}
