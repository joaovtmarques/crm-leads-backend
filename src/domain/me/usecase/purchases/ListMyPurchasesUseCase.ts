export type ListMyPurchasesCommand = {
  userId: string;
  role: string;
  page?: number;
  pageSize?: number;
};

export type ListMyPurchasesItem = {
  id: string;
  type: string;
  purchasedAt: string;
  package: {
    id: string;
    name: string;
    totalLeads: number;
    price: string;
  };
  remainingLeads: number;
  usedLeads: number;
};

export type ListMyPurchasesResult = {
  page: number;
  pageSize: number;
  total: number;
  summary: {
    totalPurchasedLeads: number;
    totalUsedLeads: number;
    totalRemainingLeads: number;
  };
  items: ListMyPurchasesItem[];
};

export interface ListMyPurchasesUseCase {
  execute(command: ListMyPurchasesCommand): Promise<ListMyPurchasesResult>;
}
