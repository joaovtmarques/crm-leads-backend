import { AffiliateProfile } from "../model/AffiliateProfile";

export interface AffiliateProfileRepository {
  create(profile: AffiliateProfile): Promise<void>;
  save(profile: AffiliateProfile): Promise<void>;

  findById(id: string): Promise<AffiliateProfile | null>;
  findByUserId(userId: string): Promise<AffiliateProfile | null>;
}
