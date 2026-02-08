import {
  EmailAlreadyInUseError,
  RequiredFieldError,
} from "@/domain/user/errors/UserErrors";
import type { CreateUserUseCase } from "@/domain/user/usecase/create/CreateUserUseCase";
import type { Request, Response } from "express";
import { UserController } from "@/infra/http/controllers/UserController";
import type { ListUsersUseCase } from "@/domain/user/usecase/list/ListUsersUseCase";
import type { UpdateUserStatusUseCase } from "@/domain/user/usecase/status/UpdateUserStatusUseCase";

function makeRes() {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res as Response;
}

describe("UserController.create", () => {
  test("should call usecase with mapped body and return 201 with result", async () => {
    const execute = jest.fn().mockResolvedValue({
      id: "user-id",
      name: "João",
      email: "joao@email.com",
      phone: "11999999999",
      role: "ADMIN",
      credits: 2,
    });

    const createUserUseCase: CreateUserUseCase = {
      execute,
    } as any;
    const listUsersUseCase: ListUsersUseCase = {
      execute,
    } as any;
    const updateUserUseCase: UpdateUserStatusUseCase = {
      execute,
    } as any;

    const controller = new UserController(
      createUserUseCase,
      listUsersUseCase,
      updateUserUseCase
    );

    const req = {
      body: {
        name: "João",
        email: "  JOAO@EMAIL.COM ",
        phone: "11999999999",
        password: "123456",
        cpf: "12345678900",
        company: "ACME",
        role: "ADMIN",
        initialCredits: 5,
      },
    } as Partial<Request> as Request;

    const res = makeRes();

    await controller.create(req, res);

    expect(execute).toHaveBeenCalledTimes(1);
    expect(execute).toHaveBeenCalledWith({
      name: "João",
      email: "  JOAO@EMAIL.COM ",
      phone: "11999999999",
      password: "123456",
      cpf: "12345678900",
      company: "ACME",
      role: "ADMIN",
      initialCredits: 5,
    });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({
      id: "user-id",
      name: "João",
      email: "joao@email.com",
      phone: "11999999999",
      role: "ADMIN",
      credits: 2,
    });
  });

  test("should return 400 when RequiredFieldError is thrown", async () => {
    const execute = jest
      .fn()
      .mockRejectedValue(new RequiredFieldError("email"));
    const createUserUseCase: CreateUserUseCase = {
      execute,
    } as any;
    const listUsersUseCase: ListUsersUseCase = {
      execute,
    } as any;
    const updateUserUseCase: UpdateUserStatusUseCase = {
      execute,
    } as any;

    const controller = new UserController(
      createUserUseCase,
      listUsersUseCase,
      updateUserUseCase
    );

    const req = {
      body: {
        name: "João",
        phone: "11999999999",
        password: "123456",
        role: "ADMIN",
      },
    } as Partial<Request> as Request;

    const res = makeRes();

    await controller.create(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Campo obrigatório: O campo email é obrigatório.",
    });
  });

  test("should return 409 when EmailAlreadyInUseError is thrown", async () => {
    const execute = jest
      .fn()
      .mockRejectedValue(new EmailAlreadyInUseError("email@test.com"));
    const createUserUseCase: CreateUserUseCase = {
      execute,
    } as any;
    const listUsersUseCase: ListUsersUseCase = {
      execute,
    } as any;
    const updateUserUseCase: UpdateUserStatusUseCase = {
      execute,
    } as any;

    const controller = new UserController(
      createUserUseCase,
      listUsersUseCase,
      updateUserUseCase
    );

    const req = {
      body: {
        name: "João",
        email: "joao@email.com",
        phone: "11999999999",
        password: "123456",
        role: "ADMIN",
      },
    } as Partial<Request> as Request;

    const res = makeRes();

    await controller.create(req, res);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      message: "E-mail já está em uso.",
    });
  });

  test("should return 500 when an unknown error is thrown", async () => {
    const execute = jest.fn().mockRejectedValue(new Error("boom"));
    const createUserUseCase: CreateUserUseCase = {
      execute,
    } as any;
    const listUsersUseCase: ListUsersUseCase = {
      execute,
    } as any;
    const updateUserUseCase: UpdateUserStatusUseCase = {
      execute,
    } as any;

    const controller = new UserController(
      createUserUseCase,
      listUsersUseCase,
      updateUserUseCase
    );

    const req = {
      body: {
        name: "João",
        email: "joao@email.com",
        phone: "11999999999",
        password: "123456",
        role: "ADMIN",
      },
    } as Partial<Request> as Request;

    const res = makeRes();

    await controller.create(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Erro interno ao criar usuário.",
    });
  });
});
