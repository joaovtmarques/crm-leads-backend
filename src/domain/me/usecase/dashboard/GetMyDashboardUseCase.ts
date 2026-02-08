export type GetMyDashboardCommand = {
  userId: string;
  role: string;
};

export type GetMyDashboardResult = {
  credits: number;
  leadRequests: {
    requested: number; // PENDING
    inReview: number; // IN_REVIEW
    approved: number; // APPROVED
    rejected: number; // REJECTED
  };
  appointments: {
    total: number;
    byProgress: Record<string, number>;
    salesConcluded: number;
    conversionRate: number;
  };
};

export interface GetMyDashboardUseCase {
  execute(command: GetMyDashboardCommand): Promise<GetMyDashboardResult>;
}
