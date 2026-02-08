import type { LeadRequestStatus } from "../enums/LeadRequestStatus";

export type LeadRequestEntity = {
  id: string;
  consultantId: string;
  status: LeadRequestStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type LeadRequestWithItems = LeadRequestEntity & {
  leadIds: string[];
};

export interface LeadRequestRepository {
  create(params: {
    consultantId: string;
    leadIds: string[];
  }): Promise<LeadRequestWithItems>;
  findById(requestId: string): Promise<LeadRequestWithItems | null>;
  findByConsultantId(consultantId: string): Promise<LeadRequestWithItems[]>;
  list(params: {
    status?: LeadRequestStatus;
    consultantId?: string;
  }): Promise<LeadRequestWithItems[]>;
  updateStatus(
    requestId: string,
    status: LeadRequestStatus
  ): Promise<LeadRequestEntity>;
  countByConsultantIdGroupedByStatus(
    consultantId: string
  ): Promise<Record<string, number>>;
}
