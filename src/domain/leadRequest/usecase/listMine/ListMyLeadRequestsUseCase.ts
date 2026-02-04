import type { LeadRequestListItem } from "../list/ListLeadRequestsUseCase";

export type ListMyLeadRequestsCommand = {
  userId: string;
};

export type ListMyLeadRequestsResult = {
  items: LeadRequestListItem[];
};

export interface ListMyLeadRequestsUseCase {
  execute(
    command: ListMyLeadRequestsCommand
  ): Promise<ListMyLeadRequestsResult>;
}
