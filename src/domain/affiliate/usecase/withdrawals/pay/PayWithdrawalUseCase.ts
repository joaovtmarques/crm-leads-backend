export type PayWithdrawalCommand = {
  requesterRole: string;
  withdrawalId: string;
};

export type PayWithdrawalResult = {
  id: string;
  status: string;
};

export interface PayWithdrawalUseCase {
  execute(command: PayWithdrawalCommand): Promise<PayWithdrawalResult>;
}
