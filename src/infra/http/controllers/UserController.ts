/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  EmailAlreadyInUseError,
  RequiredFieldError,
} from "@/domain/user/errors/UserErrors";
import type { CreateUserUseCase } from "@/domain/user/usecase/create/CreateUserUseCase";
import type { Request, Response } from "express";

export class UserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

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
}
