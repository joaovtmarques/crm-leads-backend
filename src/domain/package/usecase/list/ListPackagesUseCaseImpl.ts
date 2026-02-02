import type { PackageRepository } from "../../repository/PackageRepository";
import type { ListPackagesCommand } from "./ListPackagesCommand";
import type { ListPackagesResult } from "./ListPackagesResult";
import type { ListPackagesUseCase } from "./ListPackagesUseCase";

export class ListPackagesUseCaseImpl implements ListPackagesUseCase {
  constructor(private readonly packageRepository: PackageRepository) {}

  async execute(command: ListPackagesCommand): Promise<ListPackagesResult> {
    const includeInactive = command.includeInactive === true;

    const packages = includeInactive
      ? await this.packageRepository.findActive()
      : await this.packageRepository.findActive();

    return {
      packages: packages.map((pkg) => ({
        id: pkg.id,
        name: pkg.toJSON().name,
        totalLeads: pkg.totalLeads,
        priceCents: pkg.priceCents,
        pricePerLeadCents: pkg.pricePerLeadCents,
        highlight: pkg.toJSON().highlight,
      })),
    };
  }
}
