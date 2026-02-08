import type { Request, Response } from "express";
import type { ListAffiliatesUseCase } from "@/domain/affiliate/usecase/list/ListAffiliatesUseCase";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";

export class AffiliateController {
  constructor(private readonly listAffiliatesUseCase: ListAffiliatesUseCase) {}

  list = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;

      const q = req.query.q ? String(req.query.q) : undefined;

      const active =
        req.query.active === undefined
          ? undefined
          : String(req.query.active) === "true"
            ? true
            : String(req.query.active) === "false"
              ? false
              : undefined;

      const page = req.query.page ? Number(req.query.page) : 1;
      const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;

      const result = await this.listAffiliatesUseCase.execute({
        requesterRole: user?.role as string,
        q,
        active,
        page,
        pageSize,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao listar afiliados." });
    }
  };
}
