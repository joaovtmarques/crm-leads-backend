import type { Request, Response } from "express";

import type { ListPackagesUseCase } from "@/domain/package/usecase/list/ListPackagesUseCase";
import type { CreatePackageUseCase } from "@/domain/package/usecase/create/CreatePackageUseCase";
import type { UpdatePackageUseCase } from "@/domain/package/usecase/update/UpdatePackageUseCase";

import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";
import {
  PackageNameAlreadyExistsError,
  PackageNotFoundError,
  InvalidMoneyAmountError,
  InvalidPackageLeadsError,
  RequiredFieldError,
} from "@/domain/package/errors/PackageErrors";

export class PackageController {
  constructor(
    private readonly listPackagesUseCase: ListPackagesUseCase,
    private readonly createPackageUseCase: CreatePackageUseCase,
    private readonly updatePackageUseCase: UpdatePackageUseCase
  ) {}

  list = async (req: Request, res: Response): Promise<Response> => {
    const user = (req as any).user;

    const includeInactiveParam = req.query.includeInactive;
    const includeInactive =
      user?.role === "ADMIN" &&
      (includeInactiveParam === "true" || includeInactiveParam === "1");

    const result = await this.listPackagesUseCase.execute({
      includeInactive,
    });

    return res.status(200).json(result);
  };

  create = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;

      const result = await this.createPackageUseCase.execute({
        requesterRole: user.role,
        name: req.body.name,
        leads: req.body.leads,
        bonus: req.body.bonus,
        price: req.body.price,
        order: req.body.order,
        active: req.body.active,
        highlight: req.body.highlight,
      });

      return res.status(201).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      if (
        err instanceof RequiredFieldError ||
        err instanceof InvalidPackageLeadsError ||
        err instanceof InvalidMoneyAmountError ||
        err instanceof PackageNameAlreadyExistsError
      ) {
        return res.status(400).json({ message: err.message });
      }

      return res.status(500).json({ message: "Erro interno ao criar pacote." });
    }
  };

  update = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;

      const idParam = req.params.id;
      if (Array.isArray(idParam) || !idParam) {
        return res.status(400).json({ message: "ID de pacote inválido." });
      }

      const result = await this.updatePackageUseCase.execute({
        requesterRole: user.role,
        packageId: idParam,

        name: req.body.name,
        leads: req.body.leads,
        bonus: req.body.bonus,
        price: req.body.price,
        order: req.body.order,
        active: req.body.active,
        highlight: req.body.highlight,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof OnlyAdminsAllowedError) {
        return res.status(403).json({ message: err.message });
      }

      if (err instanceof PackageNotFoundError) {
        return res.status(404).json({ message: err.message });
      }

      if (
        err instanceof RequiredFieldError ||
        err instanceof InvalidPackageLeadsError ||
        err instanceof InvalidMoneyAmountError ||
        err instanceof PackageNameAlreadyExistsError
      ) {
        return res.status(400).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao atualizar pacote." });
    }
  };
}
