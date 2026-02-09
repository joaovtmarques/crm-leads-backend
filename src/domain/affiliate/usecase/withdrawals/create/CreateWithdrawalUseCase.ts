export type CreateWithdrawalCommand = {
  requesterRole: string;
  userId: string;
  amountCents: number;
};

export type CreateWithdrawalResult = {
  id: string;
  status: string;
};

export interface CreateWithdrawalUseCase {
  execute(command: CreateWithdrawalCommand): Promise<CreateWithdrawalResult>;
}
