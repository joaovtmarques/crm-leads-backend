export type ApproveLeadRequestCommand = {
  requestId: string;
};

export type ApproveLeadRequestResult = {
  id: string;
  status: string;
  deliveredLeadIds: string[];
  creditsDebited: number;
};

export interface ApproveLeadRequestUseCase {
  execute(
    command: ApproveLeadRequestCommand
  ): Promise<ApproveLeadRequestResult>;
}
