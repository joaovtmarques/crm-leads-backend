import type { LeadAvailability } from "../../enums/LeadAvailability";
import type { LeadEntity } from "../../repository/LeadRepository";

export type ListLeadsCommand = {
  userId: string;
  role: "ADMIN" | "CONSULTANT";
  availability?: LeadAvailability;
  q?: string;
  page?: number;
  pageSize?: number;
};

export type ListLeadsResult = {
  leads?: LeadEntity[];
  page: number;
  pageSize: number;
  total: number;
};

export interface ListLeadsUseCase {
  execute(command: ListLeadsCommand): Promise<ListLeadsResult>;
}
