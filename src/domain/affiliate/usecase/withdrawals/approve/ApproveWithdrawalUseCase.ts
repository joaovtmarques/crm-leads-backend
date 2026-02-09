export type ApproveWithdrawalCommand = {
  requesterRole: string;
  withdrawalId: string;
};

export type ApproveWithdrawalResult = {
  id: string;
  status: string;
};

export interface ApproveWithdrawalUseCase {
  execute(command: ApproveWithdrawalCommand): Promise<ApproveWithdrawalResult>;
}
