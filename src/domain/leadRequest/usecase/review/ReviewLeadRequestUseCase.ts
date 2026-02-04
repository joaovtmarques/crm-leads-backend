export type ReviewLeadRequestCommand = {
  requestId: string;
};

export type ReviewLeadRequestResult = {
  id: string;
  status: string;
};

export interface ReviewLeadRequestUseCase {
  execute(command: ReviewLeadRequestCommand): Promise<ReviewLeadRequestResult>;
}
