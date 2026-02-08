import { AffiliateProfile } from "../model/AffiliateProfile";

export interface AffiliateProfileRepository {
  create(profile: AffiliateProfile): Promise<void>;
  save(profile: AffiliateProfile): Promise<void>;

  findById(id: string): Promise<AffiliateProfile | null>;
  findByUserId(userId: string): Promise<AffiliateProfile | null>;

  listWithUsers(params: {
    q?: string;
    active?: boolean;
    page: number;
    pageSize: number;
  }): Promise<{
    total: number;
    rows: Array<{
      affiliateProfileId: string;
      balanceCents: number;
      approvedLeads: number;
      createdAt: Date;
      user: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        active: boolean;
        createdAt: Date;
      };
    }>;
  }>;
}
