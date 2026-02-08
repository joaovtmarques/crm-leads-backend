import { Commission, CommissionStatus } from "../model/Commission";

export type ListCommissionsParams = {
  status?: CommissionStatus;
  page: number;
  pageSize: number;
};

export type ListCommissionsRow = {
  id: string;
  affiliateId: string;
  leadId: string;
  valueCents: number;
  status: CommissionStatus;
  approvedAt: Date | null;
  approvedBy: string | null;
  createdAt: Date;

  affiliate: {
    id: string;
    user: {
      id: string;
      name: string;
      email: string;
      phone: string;
    };
  };

  lead: {
    id: string;
    name: string;
    phone: string;
    vehiclePlate: string;
    city: string;
    state: string;
    commissioned: boolean;
  };
};

export type ListCommissionsResult = {
  total: number;
  rows: ListCommissionsRow[];
};

export interface CommissionRepository {
  create(commission: Commission): Promise<void>;
  save(commission: Commission): Promise<void>;

  findById(id: string): Promise<Commission | null>;
  list(params: ListCommissionsParams): Promise<ListCommissionsResult>;
}
