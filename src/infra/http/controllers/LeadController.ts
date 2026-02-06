/* eslint-disable @typescript-eslint/no-explicit-any */
import { LeadAvailability } from "@/domain/lead/enums/LeadAvailability";
import type { ListLeadsUseCase } from "@/domain/lead/usecase/list/ListLeadsUseCase";
import type { ListMyLeadsUseCase } from "@/domain/lead/usecase/listMy/ListMyLeadsUseCase";
import type { Request, Response } from "express";

export class LeadController {
  constructor(
    private readonly listLeadsUseCase: ListLeadsUseCase,
    private readonly listMyLeadsUseCase: ListMyLeadsUseCase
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
