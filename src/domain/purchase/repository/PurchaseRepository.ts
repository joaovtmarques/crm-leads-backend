import { Purchase } from "../model/Purchase";

export interface PurchaseRepository {
  create(purchase: Purchase): Promise<void>;
  save(purchase: Purchase): Promise<void>;

  findById(id: string): Promise<Purchase | null>;
  findByUserId(userId: string): Promise<Purchase[]>;
  findOldestWithRemaining(userId: string): Promise<Purchase | null>;
  existsByUserAndPackageCreatedAt(
    userId: string,
    packageId: string,
    createdAtIso: string
  ): Promise<boolean>;

  findAvailableByUserId(userId: string): Promise<Purchase[]>;
  decrementRemaining(purchaseId: string, amount: number): Promise<void>;
}
