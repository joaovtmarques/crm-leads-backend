import type { LeadRepository } from "@/domain/lead/repository/LeadRepository";
import type {
  ListMyLeadsCommand,
  ListMyLeadsResult,
  ListMyLeadsUseCase,
} from "./ListMyLeadsUseCase";

export class ListMyLeadsUseCaseImpl implements ListMyLeadsUseCase {
  constructor(private readonly leadRepo: LeadRepository) {}

  async execute(command: ListMyLeadsCommand): Promise<ListMyLeadsResult> {
    const pageRaw = command.page ?? 1;
    const pageSizeRaw = command.pageSize ?? 20;

    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
    const pageSize =
      Number.isFinite(pageSizeRaw) && pageSizeRaw > 0 && pageSizeRaw <= 100
        ? pageSizeRaw
        : 20;

    const { total, rows } = await this.leadRepo.listConsumedByUser({
      userId: command.userId,
      page,
      pageSize,
    });

    return {
      page,
      pageSize,
      total,
      leads: rows.map((l) => ({
        id: l.id,
        name: l.name,
        phone: l.phone,
        vehiclePlate: l.vehiclePlate,
        vehicleType: l.vehicleType,
        city: l.city,
        state: l.state,
        createdAt: l.createdAt.toISOString(),
      })),
    };
  }
}
