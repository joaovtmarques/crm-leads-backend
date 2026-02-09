export type RejectWithdrawalCommand = {
  requesterRole: string;
  withdrawalId: string;
};

export type RejectWithdrawalResult = {
  id: string;
  status: string;
};

export interface RejectWithdrawalUseCase {
  execute(command: RejectWithdrawalCommand): Promise<RejectWithdrawalResult>;
}
