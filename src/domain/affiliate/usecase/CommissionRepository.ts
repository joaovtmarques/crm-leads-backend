import { Commission } from "../model/Commission";

export interface CommissionRepository {
  create(commission: Commission): Promise<void>;
  findByAffiliateId(affiliateId: string): Promise<Commission[]>;
  findByLeadId(leadId: string): Promise<Commission[]>;
}
