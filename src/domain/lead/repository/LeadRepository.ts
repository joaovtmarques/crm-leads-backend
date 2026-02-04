import type { LeadAvailability } from "../enums/LeadAvailability";

export type LeadEntity = {
  id: string;
  availability: LeadAvailability;
};

export interface LeadRepository {
  findManyByIds(ids: string[]): Promise<LeadEntity[]>;
  setAvailabilityMany(params: {
    leadIds: string[];
    availability: LeadAvailability;
  }): Promise<void>;
  deliverToUser(params: { leadIds: string[]; userId: string }): Promise<void>;
}
