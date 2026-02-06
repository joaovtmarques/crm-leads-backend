import type { LeadAvailability } from "../../enums/LeadAvailability";
import type { LeadRepository } from "../../repository/LeadRepository";
import type {
  ListLeadsCommand,
  ListLeadsResult,
  ListLeadsUseCase,
} from "./ListLeadsUseCase";

export class ListLeadsUseCaseImpl implements ListLeadsUseCase {
  constructor(private readonly leadRepository: LeadRepository) {}

  async execute(command: ListLeadsCommand): Promise<ListLeadsResult> {
    const page = Math.max(1, Number(command.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(command.pageSize ?? 20)));

    const availability: LeadAvailability = (command.availability ??
      "AVAILABLE") as LeadAvailability;

    const { leads } = await this.leadRepository.findMany({
      availability,
      q: command.q?.toString(),
      page,
      pageSize,
    });

    return {
      leads,
      page,
      pageSize,
      total: leads?.length || 0,
    };
  }
}
