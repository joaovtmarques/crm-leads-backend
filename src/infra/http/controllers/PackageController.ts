import type { ListPackagesUseCase } from "@/domain/package/usecase/list/ListPackagesUseCase";
import type { Request, Response } from "express";

export class PackageController {
  constructor(private readonly listPackagesUseCase: ListPackagesUseCase) {}

  list = async (_req: Request, res: Response): Promise<Response> => {
    const result = await this.listPackagesUseCase.execute({});

    return res.status(200).json(result);
  };
}
