import { LeadAvailability } from "@/domain/lead/enums/LeadAvailability";
import type { ListLeadsUseCase } from "@/domain/lead/usecase/list/ListLeadsUseCase";
import type { ListMyLeadsUseCase } from "@/domain/lead/usecase/listMy/ListMyLeadsUseCase";
import type { CreateLeadUseCase } from "@/domain/lead/usecase/create/CreateLeadUseCase";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import type { Request, Response } from "express";

export class LeadController {
  constructor(
    private readonly listLeadsUseCase: ListLeadsUseCase,
    private readonly listMyLeadsUseCase: ListMyLeadsUseCase,
    private readonly createLeadUseCase: CreateLeadUseCase
  ) {}

  index = async (req: Request, res: Response) => {
    const user = (req as any).user;

    if (!user?.id || !user?.role) {
      return res.status(401).json({ message: "Não autenticado." });
    }

    const availability =
      (req.query.availability as LeadAvailability | undefined) ??
      LeadAvailability.AVAILABLE;

    const q = req.query.q as string | undefined;

    const pageRaw = req.query.page ? Number(req.query.page) : 1;
    const pageSizeRaw = req.query.pageSize ? Number(req.query.pageSize) : 20;

    const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
    const pageSize =
      Number.isFinite(pageSizeRaw) && pageSizeRaw > 0 && pageSizeRaw <= 100
        ? pageSizeRaw
        : 20;

    const result = await this.listLeadsUseCase.execute({
      userId: user.id,
      role: user.role,
      availability,
      q,
      page,
      pageSize,
    });

    return res.status(200).json(result);
  };

  create = async (req: Request, res: Response) => {
    try {
      const user = (req as any).user;

      if (!user?.role) {
        return res.status(401).json({ message: "Não autenticado." });
      }

      const result = await this.createLeadUseCase.execute({
        requesterRole: user.role,

        name: req.body.name,
        email: req.body.email ?? null,
        phone: req.body.phone,

        vehiclePlate: req.body.vehiclePlate,
        vehicleBrand: req.body.vehicleBrand ?? null,
        vehicleModel: req.body.vehicleModel ?? null,
        vehicleYear: req.body.vehicleYear ?? null,
        vehicleType: req.body.vehicleType,

        city: req.body.city,
        state: req.body.state,

        notes: req.body.notes ?? null,
        urgent: req.body.urgent ?? false,
        status: req.body.status,
      });

      return res.status(201).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      if (err?.name === "RequiredFieldError") {
        return res.status(400).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao cadastrar lead." });
    }
  };

  me = async (req: Request, res: Response) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({ message: "Não autenticado." });
    }

    const page = req.query.page ? Number(req.query.page) : 1;
    const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;

    const result = await this.listMyLeadsUseCase.execute({
      userId: user.id,
      page,
      pageSize,
    });

    return res.status(200).json(result);
  };
}
