import type { LeadStatus } from "@/domain/lead/model/Lead";

export type CreateLeadCommand = {
  requesterRole: string;

  name: string;
  email?: string | null;
  phone: string;

  vehiclePlate: string;
  vehicleBrand?: string | null;
  vehicleModel?: string | null;
  vehicleYear?: number | null;
  vehicleType: string;

  city: string;
  state: string;

  notes?: string | null;
  urgent?: boolean;
  status?: LeadStatus;
};

export type CreateLeadResult = {
  id: string;
};

export interface CreateLeadUseCase {
  execute(command: CreateLeadCommand): Promise<CreateLeadResult>;
}
