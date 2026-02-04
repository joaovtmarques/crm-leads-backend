export type ListLeadRequestsCommand = {
  status?: string;
  consultantId?: string;
};

export type LeadRequestListItem = {
  id: string;
  status: string;
  consultantId: string;
  leadIds: string[];
  createdAt: string;
  updatedAt: string;
};

export type ListLeadRequestsResult = {
  items: LeadRequestListItem[];
};

export interface ListLeadRequestsUseCase {
  execute(command: ListLeadRequestsCommand): Promise<ListLeadRequestsResult>;
}
