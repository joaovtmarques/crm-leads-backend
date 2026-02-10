import type { PackageRepository } from "../../repository/PackageRepository";
import type { ListPackagesCommand } from "./ListPackagesCommand";
import type { ListPackagesResult } from "./ListPackagesResult";
import type { ListPackagesUseCase } from "./ListPackagesUseCase";

export class ListPackagesUseCaseImpl implements ListPackagesUseCase {
  constructor(private readonly packageRepository: PackageRepository) {}

  async execute(command: ListPackagesCommand): Promise<ListPackagesResult> {
    const includeInactive = command.includeInactive === true;

    const packages = includeInactive
      ? await this.packageRepository.findAll()
      : await this.packageRepository.findActive();

    return {
      packages: packages.map((pkg) => {
        const data = pkg.toJSON();

        return {
          id: pkg.id,
          name: data.name,
          totalLeads: pkg.totalLeads,
          priceCents: pkg.priceCents,
          pricePerLeadCents: pkg.pricePerLeadCents,
          highlight: data.highlight,
          order: data.order,
          active: data.active,
          leads: data.leads,
          bonus: data.bonus,
        };
      }),
    };
  }
}
