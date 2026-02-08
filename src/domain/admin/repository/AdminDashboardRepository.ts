export type AdminDashboardCounts = {
  users: {
    total: number;
    admins: number;
    consultants: number;
    affiliates: number;
    active: number;
    inactive: number;
  };
  leads: {
    total: number;
    available: number;
    requested: number;
    consumed: number;
  };
  leadRequests: {
    total: number;
    pending: number;
    inReview: number;
    approved: number;
    rejected: number;
    open: number; // pending + inReview
  };
  payments: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
  };
  packages: {
    total: number;
    active: number;
    inactive: number;
  };
};

export interface AdminDashboardRepository {
  getCounts(): Promise<AdminDashboardCounts>;
}
