import type { ConsultantProfile } from "../model/ConsultantProfile";

export interface ConsultantProfileRepository {
  create(profile: ConsultantProfile): Promise<void>;
  save(profile: ConsultantProfile): Promise<void>;

  findById(id: string): Promise<ConsultantProfile | null>;
  findByUserId(userId: string): Promise<ConsultantProfile | null>;
}
