import type { AffiliateProfileRepository } from "@/domain/affiliate/repository/AffiliateProfileRepository";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import type {
  ListAffiliatesCommand,
  ListAffiliatesResult,
  ListAffiliatesUseCase,
} from "./ListAffiliatesUseCase";

export class ListAffiliatesUseCaseImpl implements ListAffiliatesUseCase {
  constructor(
    private readonly affiliateProfileRepo: AffiliateProfileRepository
  ) {}

  async execute(command: ListAffiliatesCommand): Promise<ListAffiliatesResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const page = Math.max(1, Number(command.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(command.pageSize ?? 20)));

    const { total, rows } = await this.affiliateProfileRepo.listWithUsers({
      q: command.q,
      active: command.active,
      page,
      pageSize,
    });

    return {
      page,
      pageSize,
      total,
      items: rows.map((r) => ({
        userId: r.user.id,
        name: r.user.name,
        email: r.user.email,
        phone: r.user.phone ?? null,
        active: Boolean(r.user.active),
        createdAt: r.user.createdAt.toISOString(),
        affiliateProfileId: r.affiliateProfileId,
        balanceCents: r.balanceCents,
        approvedLeads: r.approvedLeads,
      })),
    };
  }
}
