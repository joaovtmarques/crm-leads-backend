/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";

import type { GetAdminDashboardUseCase } from "@/domain/admin/usecase/dashboard/GetAdminDashboardUseCase";
import { OnlyAdminsAllowedError } from "@/domain/admin/errors/AdminErrors";

export class AdminController {
  constructor(
    private readonly getAdminDashboardUseCase: GetAdminDashboardUseCase
  ) {}

  dashboard = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;

      const result = await this.getAdminDashboardUseCase.execute({
        role: user?.role as string,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao carregar o painel administrativo." });
    }
  };
}
