import { Lead } from "../model/Lead";
import { LeadStatus } from "../model/Lead";

export type LeadQuery = {
  status?: LeadStatus;
  consultantId?: string;
  affiliateId?: string;
  consumedById?: string;
  urgent?: boolean;
};

export interface LeadRepository {
  create(lead: Lead): Promise<void>;
  save(lead: Lead): Promise<void>;

  findById(id: string): Promise<Lead | null>;
  findMany(query: LeadQuery): Promise<Lead[]>;
}
