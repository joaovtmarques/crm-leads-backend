import {
  EmailAlreadyInUseError,
  RequiredFieldError,
} from "@/domain/user/errors/UserErrors";
import type { CreateUserUseCase } from "@/domain/user/usecase/create/CreateUserUseCase";
import type { ListUsersUseCase } from "@/domain/user/usecase/list/ListUsersUseCase";
import type { UpdateUserStatusUseCase } from "@/domain/user/usecase/status/UpdateUserStatusUseCase";
import type { Request, Response } from "express";

export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserStatusUseCase: UpdateUserStatusUseCase
  ) {}

  create = async (req: Request, res: Response): Promise<Response> => {
    try {
      const result = await this.createUserUseCase.execute({
        name: req.body?.name,
        email: req.body?.email,
        phone: req.body?.phone,
        password: req.body?.password,
        cpf: req.body?.cpf,
        company: req.body?.company,
        role: req.body?.role,
        initialCredits: req.body?.initialCredits,
      });

      return res.status(201).json(result);
    } catch (err: any) {
      if (err instanceof RequiredFieldError) {
        return res.status(400).json({
          message: `Campo obrigatório: ${err.message}`,
        });
      }

      if (err instanceof EmailAlreadyInUseError) {
        return res.status(409).json({
          message: "E-mail já está em uso.",
        });
      }

      return res.status(500).json({
        message: "Erro interno ao criar usuário.",
      });
    }
  };

  list = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;

      const role = req.query.role ? String(req.query.role) : undefined;
      const active =
        req.query.active === undefined
          ? undefined
          : String(req.query.active) === "true"
            ? true
            : String(req.query.active) === "false"
              ? false
              : undefined;

      const q = req.query.q ? String(req.query.q) : undefined;
      const page = req.query.page ? Number(req.query.page) : 1;
      const pageSize = req.query.pageSize ? Number(req.query.pageSize) : 20;

      const result = await this.listUsersUseCase.execute({
        requesterRole: user?.role as string,
        role,
        active,
        q,
        page,
        pageSize,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err?.name === "OnlyAdminsAllowedError") {
        return res.status(403).json({ message: err.message });
      }

      return res
        .status(500)
        .json({ message: "Erro interno ao listar usuários." });
    }
  };

  updateStatus = async (req: Request, res: Response): Promise<Response> => {
    try {
      const user = (req as any).user;
      const userId = String(req.params.id);

      const activeRaw = (req.body as any)?.active;
      if (typeof activeRaw !== "boolean") {
        return res
          .status(400)
          .json({ message: "Campo 'active' é obrigatório." });
      }

      const result = await this.updateUserStatusUseCase.execute({
        requesterRole: user?.role as string,
        userId,
        active: activeRaw,
      });

      return res.status(200).json(result);
    } catch (err: any) {
      if (err?.name === "OnlyAdminsAllowedError") {
        return res.status(403).json({ message: err.message });
      }
      if (err?.name === "UserNotFoundError") {
        return res.status(404).json({ message: err.message });
      }
      return res
        .status(500)
        .json({ message: "Erro interno ao atualizar status do usuário." });
    }
  };
}
