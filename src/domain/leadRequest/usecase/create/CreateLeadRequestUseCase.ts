export type CreateLeadRequestCommand = {
  userId: string;
  leadIds: string[];
};

export type CreateLeadRequestResult = {
  id: string;
  status: string;
  itemCount: number;
  createdAt: string;
};

export interface CreateLeadRequestUseCase {
  execute(command: CreateLeadRequestCommand): Promise<CreateLeadRequestResult>;
}
