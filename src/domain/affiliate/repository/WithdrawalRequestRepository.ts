import {
  WithdrawalRequest,
  WithdrawalStatus,
} from "../model/WithdrawalRequest";

export type ListWithdrawalsParams = {
  status?: WithdrawalStatus;
  page: number;
  pageSize: number;
};

export type ListWithdrawalsRow = {
  id: string;
  affiliateId: string;
  amountCents: number;
  status: WithdrawalStatus;
  createdAt: Date;
  updatedAt: Date;

  affiliate: {
    id: string;
    user: {
      id: string;
      name: string;
      email: string;
      phone: string;
    };
  };
};

export type ListWithdrawalsResult = {
  total: number;
  rows: ListWithdrawalsRow[];
};

export interface WithdrawalRequestRepository {
  create(request: WithdrawalRequest): Promise<void>;
  save(request: WithdrawalRequest): Promise<void>;

  findById(id: string): Promise<WithdrawalRequest | null>;
  findByAffiliateId(
    affiliateId: string,
    status?: WithdrawalStatus
  ): Promise<WithdrawalRequest[]>;

  list(params: ListWithdrawalsParams): Promise<ListWithdrawalsResult>;
}
