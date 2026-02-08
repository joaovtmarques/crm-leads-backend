import { WithdrawalRequest } from "../model/WithdrawalRequest";
import { WithdrawalStatus } from "../model/WithdrawalRequest";

export interface WithdrawalRequestRepository {
  create(request: WithdrawalRequest): Promise<void>;
  save(request: WithdrawalRequest): Promise<void>;

  findById(id: string): Promise<WithdrawalRequest | null>;
  findByAffiliateId(
    affiliateId: string,
    status?: WithdrawalStatus
  ): Promise<WithdrawalRequest[]>;
}
