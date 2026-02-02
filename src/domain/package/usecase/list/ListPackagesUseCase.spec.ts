import { Package } from "../../model/Package";
import { InMemoryPackageRepository } from "../__tests__/InMemoryPackageRepository";
import { ListPackagesUseCaseImpl } from "../list/ListPackagesUseCaseImpl";

describe("ListPackagesUseCase", () => {
  it("should list only active packages ordered by order", async () => {
    const repo = new InMemoryPackageRepository();

    await repo.create(
      Package.create({
        id: "p1",
        name: "Basic",
        leads: 10,
        bonus: 0,
        totalLeads: 10,
        priceCents: 1000,
        order: 2,
        active: true,
      })
    );

    await repo.create(
      Package.create({
        id: "p2",
        name: "Premium",
        leads: 20,
        bonus: 5,
        totalLeads: 25,
        priceCents: 2000,
        order: 1,
        active: false,
      })
    );

    const useCase = new ListPackagesUseCaseImpl(repo);

    const result = await useCase.execute({});

    expect(result.packages).toHaveLength(1);
    expect(result.packages[0].name).toBe("Basic");
    expect(result.packages[0].pricePerLeadCents).toBe(100);
  });
});
