export type ListAffiliatesCommand = {
  requesterRole: string;
  q?: string;
  active?: boolean;
  page?: number;
  pageSize?: number;
};

export type ListAffiliatesItem = {
  userId: string;
  name: string;
  email: string;
  phone: string | null;
  active: boolean;
  createdAt: string;

  affiliateProfileId: string;
  balanceCents: number;
  approvedLeads: number;
};

export type ListAffiliatesResult = {
  page: number;
  pageSize: number;
  total: number;
  items: ListAffiliatesItem[];
};

export interface ListAffiliatesUseCase {
  execute(command: ListAffiliatesCommand): Promise<ListAffiliatesResult>;
}
