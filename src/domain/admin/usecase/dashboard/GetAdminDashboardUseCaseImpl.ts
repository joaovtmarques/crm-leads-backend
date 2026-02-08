import type {
  GetAdminDashboardCommand,
  GetAdminDashboardResult,
  GetAdminDashboardUseCase,
} from "./GetAdminDashboardUseCase";

import type { AdminDashboardRepository } from "@/domain/admin/repository/AdminDashboardRepository";
import { OnlyAdminsAllowedError } from "@/domain/admin/errors/AdminErrors";

export class GetAdminDashboardUseCaseImpl implements GetAdminDashboardUseCase {
  constructor(private readonly adminDashboardRepo: AdminDashboardRepository) {}

  async execute(
    command: GetAdminDashboardCommand
  ): Promise<GetAdminDashboardResult> {
    if (command.role !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    return this.adminDashboardRepo.getCounts();
  }
}
