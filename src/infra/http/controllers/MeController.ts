/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";

import type { GetMyDashboardUseCase } from "@/domain/me/usecase/dashboard/GetMyDashboardUseCase";
import { OnlyConsultantsAllowedError } from "@/domain/me/errors/MeErrors";
import type { ListMyPurchasesUseCase } from "@/domain/me/usecase/purchases/ListMyPurchasesUseCase";

export class MeController {
  constructor(
    private readonly getMyDashboardUseCase: GetMyDashboardUseCase,
    private readonly listMyPurchasesUseCase: ListMyPurchasesUseCase
  ) {}

  dashboard = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;

      const result = await this.getMyDashboardUseCase.execute({
        userId: user?.id as string,
        role: user?.role as string,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyConsultantsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao carregar o painel do cliente." });
    }
  };

  purchases = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;
      const page = req.query.page ? Number(req.query.page) : 1;
      const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;

      const result = await this.listMyPurchasesUseCase.execute({
        userId: user?.id as string,
        role: user?.role as string,
        page,
        pageSize,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyConsultantsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao carregar o histórico de compras." });
    }
  };
}
