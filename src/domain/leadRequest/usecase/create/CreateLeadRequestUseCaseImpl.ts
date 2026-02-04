import type {
  CreateLeadRequestUseCase,
  CreateLeadRequestCommand,
  CreateLeadRequestResult,
} from "./CreateLeadRequestUseCase";

import {
  DuplicateLeadRequestItemError,
  LeadNotAvailableError,
  LeadNotFoundError,
} from "../../errors/LeadRequestErrors";

import { prisma } from "@/infra/prisma/prismaClient";
import type { LeadRepository } from "@/domain/lead/repository/LeadRepository";
import type { LeadRequestRepository } from "../../repository/LeadRequestRepository";
import type { ConsultantProfileRepository } from "@/domain/consultant/repository/ConsultantProfileRepository";
import type { LeadAvailability } from "@/domain/lead/enums/LeadAvailability";

type LeadSnapshot = {
  id: string;
  availability: LeadAvailability;
};

export class CreateLeadRequestUseCaseImpl implements CreateLeadRequestUseCase {
  constructor(
    private readonly leadRepo: LeadRepository,
    private readonly leadRequestRepo: LeadRequestRepository,
    private readonly consultantProfileRepo: ConsultantProfileRepository
  ) {}

  async execute(
    command: CreateLeadRequestCommand
  ): Promise<CreateLeadRequestResult> {
    const uniqueLeadIds = Array.from(
      new Set((command.leadIds ?? []).filter(Boolean))
    );

    if (uniqueLeadIds.length === 0) {
      throw new LeadNotFoundError();
    }

    const consultantId = await this.consultantProfileRepo.findIdByUserId(
      command.userId
    );

    if (!consultantId) {
      // fallback seguro: sem perfil não existe request válida
      throw new LeadNotFoundError();
    }

    const leads = (await this.leadRepo.findManyByIds(
      uniqueLeadIds
    )) as LeadSnapshot[];

    // se não bate a quantidade, algum id não existe
    if (leads.length !== uniqueLeadIds.length) {
      throw new LeadNotFoundError();
    }

    const notAvailable = leads.some(
      (lead) => lead.availability !== ("AVAILABLE" as LeadAvailability)
    );

    if (notAvailable) {
      throw new LeadNotAvailableError();
    }

    // evita duplicidade: mesmo lead em request PENDING/IN_REVIEW do mesmo consultor
    const alreadyRequested = await prisma.leadRequestItem.findFirst({
      where: {
        leadId: { in: uniqueLeadIds },
        leadRequest: {
          consultantId,
          status: { in: ["PENDING", "IN_REVIEW"] },
        },
      },
      select: { id: true },
    });

    if (alreadyRequested) {
      throw new DuplicateLeadRequestItemError();
    }

    const created = await prisma.$transaction(async () => {
      await this.leadRepo.setAvailabilityMany({
        leadIds: uniqueLeadIds,
        availability: "REQUESTED" as LeadAvailability,
      });

      return this.leadRequestRepo.create({
        consultantId,
        leadIds: uniqueLeadIds,
      });
    });

    return {
      id: created.id,
      status: created.status,
      itemCount: created.leadIds.length,
      createdAt: created.createdAt.toISOString(),
    };
  }
}
