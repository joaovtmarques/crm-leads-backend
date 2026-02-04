export type RejectLeadRequestCommand = {
  requestId: string;
};

export type RejectLeadRequestResult = {
  id: string;
  status: string;
};

export interface RejectLeadRequestUseCase {
  execute(command: RejectLeadRequestCommand): Promise<RejectLeadRequestResult>;
}
