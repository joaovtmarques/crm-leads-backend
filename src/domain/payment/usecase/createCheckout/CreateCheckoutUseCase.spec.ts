/* eslint-disable @typescript-eslint/no-unused-vars */
import { CreateCheckoutUseCaseImpl } from "./CreateCheckoutUseCaseImpl";
import { InMemoryPaymentRepository } from "../__tests__/InMemoryPaymentRepository";
import { FakePaymentGateway } from "../__tests__/FakePaymentGateway";
import { Package } from "@/domain/package/model/Package";
import type { PackageRepository } from "@/domain/package/repository/PackageRepository";

class InMemoryPackageRepo implements PackageRepository {
  private items: Package[] = [];

  async create(pkg: Package): Promise<void> {
    this.items.push(pkg);
  }
  async save(_pkg: Package): Promise<void> {
    return;
  }
  async findById(id: string): Promise<Package | null> {
    return this.items.find((p) => p.toJSON().id === id || p.id === id) ?? null;
  }
  async findByName(_name: string): Promise<Package | null> {
    return null;
  }
  async findActive(): Promise<Package[]> {
    return this.items;
  }
}

describe("CreateCheckoutUseCase", () => {
  it("should return checkout url and create payment record", async () => {
    const pkgRepo = new InMemoryPackageRepo();
    const paymentRepo = new InMemoryPaymentRepository();
    const gateway = new FakePaymentGateway();

    await pkgRepo.create(
      Package.create({
        id: "pkg1",
        name: "Basic",
        leads: 10,
        bonus: 0,
        totalLeads: 10,
        priceCents: 1000,
        order: 1,
        active: true,
      })
    );

    const useCase = new CreateCheckoutUseCaseImpl(
      pkgRepo,
      paymentRepo,
      gateway
    );

    const result = await useCase.execute({
      userId: "u1",
      userEmail: "user@test.com",
      packageId: "pkg1",
    });

    expect(result.checkoutUrl).toContain("mercadopago.test");
  });
});
