/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Request, Response } from "express";
import type { CreateLeadRequestUseCase } from "@/domain/leadRequest/usecase/create/CreateLeadRequestUseCase";
import type { ListMyLeadRequestsUseCase } from "@/domain/leadRequest/usecase/listMine/ListMyLeadRequestsUseCase";
import type { ListLeadRequestsUseCase } from "@/domain/leadRequest/usecase/list/ListLeadRequestsUseCase";
import type { ReviewLeadRequestUseCase } from "@/domain/leadRequest/usecase/review/ReviewLeadRequestUseCase";
import type { ApproveLeadRequestUseCase } from "@/domain/leadRequest/usecase/approve/ApproveLeadRequestUseCase";
import type { RejectLeadRequestUseCase } from "@/domain/leadRequest/usecase/reject/RejectLeadRequestUseCase";
import {
  DuplicateLeadRequestItemError,
  LeadNotAvailableError,
  LeadNotFoundError,
  LeadRequestInvalidStatusError,
  LeadRequestNotFoundError,
  NotEnoughCreditsError,
} from "@/domain/leadRequest/errors/LeadRequestErrors";

export class LeadRequestController {
  constructor(
    private readonly createLeadRequestUseCase: CreateLeadRequestUseCase,
    private readonly listMyLeadRequestsUseCase: ListMyLeadRequestsUseCase,
    private readonly listLeadRequestsUseCase: ListLeadRequestsUseCase,
    private readonly reviewLeadRequestUseCase: ReviewLeadRequestUseCase,
    private readonly approveLeadRequestUseCase: ApproveLeadRequestUseCase,
    private readonly rejectLeadRequestUseCase: RejectLeadRequestUseCase
  ) {}

  create = async (req: Request, res: Response): Promise<Response> => {
    try {
      const userId = (req as any).user?.id as string;

      const result = await this.createLeadRequestUseCase.execute({
        userId,
        leadIds: req.body?.leadIds ?? [],
      });

      return res.status(201).json(result);
    } catch (err: any) {
      if (err instanceof LeadNotFoundError)
        return res.status(404).json({ message: err.message });
      if (err instanceof LeadNotAvailableError)
        return res.status(409).json({ message: err.message });
      if (err instanceof DuplicateLeadRequestItemError)
        return res.status(409).json({ message: err.message });

      return res
        .status(500)
        .json({ message: "Erro interno ao solicitar leads." });
    }
  };

  listMine = async (req: Request, res: Response): Promise<Response> => {
    try {
      const userId = (req as any).user?.id as string;

      const result = await this.listMyLeadRequestsUseCase.execute({ userId });
      return res.status(200).json(result);
    } catch (err: any) {
      return res
        .status(500)
        .json({ message: "Erro interno ao listar solicitações." });
    }
  };

  listAll = async (req: Request, res: Response): Promise<Response> => {
    try {
      const result = await this.listLeadRequestsUseCase.execute({
        status: req.query?.status as string | undefined,
        consultantId: req.query?.consultantId as string | undefined,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      return res
        .status(500)
        .json({ message: "Erro interno ao listar solicitações." });
    }
  };

  review = async (req: Request, res: Response): Promise<Response> => {
    try {
      const idParam = req.params.id;
      const requestId = Array.isArray(idParam) ? idParam[0] : idParam;
      const result = await this.reviewLeadRequestUseCase.execute({
        requestId,
      });
      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof LeadRequestNotFoundError)
        return res.status(404).json({ message: err.message });
      if (err instanceof LeadRequestInvalidStatusError)
        return res.status(409).json({ message: err.message });

      return res
        .status(500)
        .json({ message: "Erro interno ao revisar solicitação." });
    }
  };

  approve = async (req: Request, res: Response): Promise<Response> => {
    try {
      const idParam = req.params.id;
      const requestId = Array.isArray(idParam) ? idParam[0] : idParam;
      const result = await this.approveLeadRequestUseCase.execute({
        requestId,
      });
      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof LeadRequestNotFoundError)
        return res.status(404).json({ message: err.message });
      if (err instanceof LeadRequestInvalidStatusError)
        return res.status(409).json({ message: err.message });
      if (err instanceof NotEnoughCreditsError)
        return res.status(409).json({ message: err.message });

      return res
        .status(500)
        .json({ message: "Erro interno ao aprovar solicitação." });
    }
  };

  reject = async (req: Request, res: Response): Promise<Response> => {
    try {
      const idParam = req.params.id;
      const requestId = Array.isArray(idParam) ? idParam[0] : idParam;
      const result = await this.rejectLeadRequestUseCase.execute({
        requestId,
      });
      return res.status(200).json(result);
    } catch (err: any) {
      if (err instanceof LeadRequestNotFoundError)
        return res.status(404).json({ message: err.message });
      if (err instanceof LeadRequestInvalidStatusError)
        return res.status(409).json({ message: err.message });

      return res
        .status(500)
        .json({ message: "Erro interno ao rejeitar solicitação." });
    }
  };
}
