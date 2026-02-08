/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";

import type { GetMyDashboardUseCase } from "@/domain/me/usecase/dashboard/GetMyDashboardUseCase";
import { OnlyConsultantsAllowedError } from "@/domain/me/errors/MeErrors";

export class MeController {
  constructor(private readonly getMyDashboardUseCase: GetMyDashboardUseCase) {}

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
}
