/* eslint-disable comma-dangle */
import bcrypt from "bcryptjs";
import { CreateUserUseCaseImpl } from "./CreateUserUseCaseImpl";
import { UserRole } from "../../model/User";
import {
  EmailAlreadyInUseError,
  RequiredFieldError,
} from "../../errors/UserErrors";
import { InMemoryUserRepository } from "../__tests__/ImMemoryUserRepository";

describe("CreateUserUseCaseImpl", () => {
  it("should create a user with hashed password", async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCaseImpl(userRepository);

    const output = await useCase.execute({
      name: "João Vitor",
      email: "JVSilvam@outlook.com",
      password: "123456",
      phone: "(11) 99999-9999",
      role: UserRole.CONSULTANT,
    });

    expect(output.id).toBeTruthy();
    expect(output.email).toBe("jvsilvam@outlook.com");

    const created = await userRepository.findById(output.id);
    expect(created).not.toBeNull();

    const createdUser = created!;
    expect(createdUser.password).not.toBe("123456");

    const matches = await bcrypt.compare("123456", createdUser.password);
    expect(matches).toBe(true);
  });

  it("should not allow duplicate email", async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCaseImpl(userRepository);

    await useCase.execute({
      name: "User 1",
      email: "test@email.com",
      password: "123456",
      phone: "11999999999",
      role: UserRole.CONSULTANT,
    });

    await expect(
      useCase.execute({
        name: "User 2",
        email: "TEST@email.com",
        password: "123456",
        phone: "11999999999",
        role: UserRole.CONSULTANT,
      })
    ).rejects.toBeInstanceOf(EmailAlreadyInUseError);
  });

  it("should throw RequiredFieldError when missing required fields", async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCaseImpl(userRepository);

    await expect(
      useCase.execute({
        name: "",
        email: "a@a.com",
        password: "123",
        phone: "119",
        role: UserRole.CONSULTANT,
      })
    ).rejects.toBeInstanceOf(RequiredFieldError);

    await expect(
      useCase.execute({
        name: "Ok",
        email: "",
        password: "123",
        phone: "119",
        role: UserRole.CONSULTANT,
      })
    ).rejects.toBeInstanceOf(RequiredFieldError);

    await expect(
      useCase.execute({
        name: "Ok",
        email: "a@a.com",
        password: "",
        phone: "119",
        role: UserRole.CONSULTANT,
      })
    ).rejects.toBeInstanceOf(RequiredFieldError);

    await expect(
      useCase.execute({
        name: "Ok",
        email: "a@a.com",
        password: "123",
        phone: "",
        role: UserRole.CONSULTANT,
      })
    ).rejects.toBeInstanceOf(RequiredFieldError);
  });

  it("should allow optional fields cpf and company", async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCaseImpl(userRepository);

    const output = await useCase.execute({
      name: "User",
      email: "user@email.com",
      password: "123456",
      phone: "11999999999",
      cpf: "000.000.000-00",
      company: "Minha Empresa",
      role: UserRole.AFFILIATE,
    });

    expect(output.cpf).toBe("000.000.000-00");
    expect(output.company).toBe("Minha Empresa");
  });

  it("should set initial credits when provided", async () => {
    const userRepository = new InMemoryUserRepository();
    const useCase = new CreateUserUseCaseImpl(userRepository);

    const output = await useCase.execute({
      name: "User",
      email: "credits@email.com",
      password: "123456",
      phone: "11999999999",
      role: UserRole.CONSULTANT,
      initialCredits: 10,
    });

    expect(output.credits).toBe(10);
  });
});
