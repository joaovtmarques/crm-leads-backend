import type {
  GetMyDashboardCommand,
  GetMyDashboardResult,
  GetMyDashboardUseCase,
} from "./GetMyDashboardUseCase";

import { OnlyConsultantsAllowedError } from "@/domain/me/errors/MeErrors";

import type { ConsultantProfileRepository } from "@/domain/consultant/repository/ConsultantProfileRepository";
import type { LeadRepository } from "@/domain/lead/repository/LeadRepository";
import type { LeadRequestRepository } from "@/domain/leadRequest/repository/LeadRequestRepository";
import type { UserCreditsRepository } from "@/domain/user/repository/UserCreditsRepository";

const safeInt = (value: unknown): number => {
  const n = typeof value === "number" ? value : 0;
  return Number.isFinite(n) ? n : 0;
};

export class GetMyDashboardUseCaseImpl implements GetMyDashboardUseCase {
  constructor(
    private readonly userCreditsRepo: UserCreditsRepository,
    private readonly consultantProfileRepo: ConsultantProfileRepository,
    private readonly leadRequestRepo: LeadRequestRepository,
    private readonly leadRepo: LeadRepository
  ) {}

  async execute(command: GetMyDashboardCommand): Promise<GetMyDashboardResult> {
    if (command.role !== "CONSULTANT") {
      throw new OnlyConsultantsAllowedError();
    }

    const [credits, consultantId] = await Promise.all([
      this.userCreditsRepo.getCredits(command.userId),
      this.consultantProfileRepo.findIdByUserId(command.userId),
    ]);

    // Sem perfil de consultor: retorna “zerado”, mas mantém contrato.
    if (!consultantId) {
      return {
        credits: safeInt(credits),
        leadRequests: {
          requested: 0,
          inReview: 0,
          approved: 0,
          rejected: 0,
        },
        appointments: {
          total: 0,
          byProgress: {},
          salesConcluded: 0,
          conversionRate: 0,
        },
      };
    }

    const [leadRequestCounts, progressCounts] = await Promise.all([
      this.leadRequestRepo.countByConsultantIdGroupedByStatus(consultantId),
      this.leadRepo.countConsumedByUserGroupedByProgress(command.userId),
    ]);

    const requested = safeInt(leadRequestCounts.PENDING);
    const inReview = safeInt(leadRequestCounts.IN_REVIEW);
    const approved = safeInt(leadRequestCounts.APPROVED);
    const rejected = safeInt(leadRequestCounts.REJECTED);

    const byProgress = progressCounts.byProgress ?? {};
    const totalAppointments = safeInt(progressCounts.total);

    // Definição prática: venda concretizada = FINISHED (você pode trocar por CONVERTED depois)
    const salesConcluded = safeInt(byProgress.FINISHED);

    const conversionRate =
      approved > 0 ? Math.round((salesConcluded / approved) * 100) : 0;

    return {
      credits: safeInt(credits),
      leadRequests: {
        requested,
        inReview,
        approved,
        rejected,
      },
      appointments: {
        total: totalAppointments,
        byProgress,
        salesConcluded,
        conversionRate,
      },
    };
  }
}
