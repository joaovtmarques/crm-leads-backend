import type { AdminDashboardCounts } from "@/domain/admin/repository/AdminDashboardRepository";

export type GetAdminDashboardCommand = {
  role: string;
};

export type GetAdminDashboardResult = AdminDashboardCounts;

export interface GetAdminDashboardUseCase {
  execute(command: GetAdminDashboardCommand): Promise<GetAdminDashboardResult>;
}
