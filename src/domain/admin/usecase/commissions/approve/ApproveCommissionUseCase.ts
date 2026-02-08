export type ApproveCommissionCommand = {
  requesterRole: string;
  adminUserId: string;
  commissionId: string;
};

export type ApproveCommissionResult = {
  commissionId: string;
};

export interface ApproveCommissionUseCase {
  execute(command: ApproveCommissionCommand): Promise<ApproveCommissionResult>;
}
