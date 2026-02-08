export type MePurchaseRow = {
  id: string;
  type: string;
  remaining: number;
  createdAt: Date;
  package: {
    id: string;
    name: string;
    totalLeads: number;
    price: string; // Decimal vem como string via Prisma
  };
};

export type ListMyPurchasesRepositoryResult = {
  total: number;
  rows: MePurchaseRow[];
};

export interface MePurchasesRepository {
  listMyPurchases(params: {
    userId: string;
    page: number;
    pageSize: number;
  }): Promise<ListMyPurchasesRepositoryResult>;
}
