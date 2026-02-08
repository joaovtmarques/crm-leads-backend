import type { LeadAvailability } from "../enums/LeadAvailability";
import type { LeadProgressStatus } from "../enums/LeadProgressStatus";
import type { LeadStatus } from "../model/Lead";
import type { ListLeadsResult } from "../usecase/list/ListLeadsUseCase";

export type LeadEntity = {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  vehiclePlate: string;
  vehicleType: string;
  city: string;
  state: string;
  notes: string | null;
  urgent: boolean;
  status: LeadStatus;
  availability: LeadAvailability;
  progress: LeadProgressStatus;
  createdAt: string;
};

export type LeadFindManyParams = {
  availability: LeadAvailability;
  q?: string;
  page: number;
  pageSize: number;
};

export type ListConsumedByUserParams = {
  userId: string;
  page: number;
  pageSize: number;
};

export type ListConsumedByUserRow = {
  id: string;
  name: string;
  phone: string;
  vehiclePlate: string;
  vehicleType: string;
  city: string;
  state: string;
  createdAt: Date;
};

export type ListConsumedByUserResult = {
  total: number;
  rows: ListConsumedByUserRow[];
};

export type CountConsumedByUserGroupedByProgressResult = {
  total: number;
  byProgress: Record<string, number>;
};

export type CreateLeadRepositoryParams = {
  lead: {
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
    urgent: boolean;
    status: LeadStatus;
  };
};

export type CreateLeadRepositoryResult = {
  id: string;
};

export interface LeadRepository {
  create(
    params: CreateLeadRepositoryParams
  ): Promise<CreateLeadRepositoryResult>;

  findManyByIds(ids: string[]): Promise<LeadEntity[]>;
  setAvailabilityMany(params: {
    leadIds: string[];
    availability: LeadAvailability;
  }): Promise<void>;
  deliverToUser(params: { leadIds: string[]; userId: string }): Promise<void>;
  findMany(params: LeadFindManyParams): Promise<ListLeadsResult>;
  listConsumedByUser(
    params: ListConsumedByUserParams
  ): Promise<ListConsumedByUserResult>;
  countConsumedByUserGroupedByProgress(
    userId: string
  ): Promise<CountConsumedByUserGroupedByProgressResult>;
}
