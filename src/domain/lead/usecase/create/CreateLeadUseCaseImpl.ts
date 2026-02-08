import type { LeadRepository } from "@/domain/lead/repository/LeadRepository";
import type {
  CreateLeadCommand,
  CreateLeadResult,
  CreateLeadUseCase,
} from "./CreateLeadUseCase";
import { Lead } from "@/domain/lead/model/Lead";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";

export class CreateLeadUseCaseImpl implements CreateLeadUseCase {
  constructor(private readonly leadRepo: LeadRepository) {}

  async execute(command: CreateLeadCommand): Promise<CreateLeadResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const lead = Lead.create({
      id: "temp",
      name: command.name,
      email: command.email ?? null,
      phone: command.phone,

      vehiclePlate: command.vehiclePlate,
      vehicleBrand: command.vehicleBrand ?? null,
      vehicleModel: command.vehicleModel ?? null,
      vehicleYear: command.vehicleYear ?? null,
      vehicleType: command.vehicleType,

      city: command.city,
      state: command.state,

      notes: command.notes ?? null,
      urgent: command.urgent ?? false,
      status: command.status,

      consultantId: null,
      affiliateId: null,
      consumedById: null,
    });

    const created = await this.leadRepo.create({
      lead: {
        name: lead.toJSON().name,
        email: lead.toJSON().email ?? null,
        phone: lead.toJSON().phone,

        vehiclePlate: lead.toJSON().vehiclePlate,
        vehicleBrand: lead.toJSON().vehicleBrand ?? null,
        vehicleModel: lead.toJSON().vehicleModel ?? null,
        vehicleYear: lead.toJSON().vehicleYear ?? null,
        vehicleType: lead.toJSON().vehicleType,

        city: lead.toJSON().city,
        state: lead.toJSON().state,

        notes: lead.toJSON().notes ?? null,
        urgent: lead.toJSON().urgent,
        status: lead.toJSON().status,
      },
    });

    return { id: created.id };
  }
}
