import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import {
  EmailAlreadyInUseError,
  RequiredFieldError,
} from "../../errors/UserErrors";
import { User } from "../../model/User";
import type { UserRepository } from "../../repository/UserRepository";
import type { CreateUserCommand } from "./CreateUserCommand";
import type { CreateUserResult } from "./CreateUserResult";
import type { CreateUserUseCase } from "./CreateUserUseCase";

export class CreateUserUseCaseImpl implements CreateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(input: CreateUserCommand): Promise<CreateUserResult> {
    if (!input) throw new RequiredFieldError("input");

    const name = input.name?.trim();
    const email = input.email?.trim().toLowerCase();
    const phone = input.phone?.trim();
    const password = input.password;

    if (!name) throw new RequiredFieldError("name");
    if (!email) throw new RequiredFieldError("email");
    if (!phone) throw new RequiredFieldError("phone");
    if (!password) throw new RequiredFieldError("password");
    if (!input.role) throw new RequiredFieldError("role");

    const emailInUse = await this.userRepository.existsByEmail(email);
    if (emailInUse) {
      throw new EmailAlreadyInUseError(email);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const initialCredits = input.initialCredits ?? 2;

    const user = User.create({
      id: crypto.randomUUID(),
      name,
      email,
      password: passwordHash,
      phone,
      cpf: input.cpf ?? null,
      company: input.company ?? null,
      role: input.role,
      credits: initialCredits,
    });

    await this.userRepository.create(user);

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      cpf: user.cpf,
      company: user.company,
      role: user.role,
      active: user.active,
      credits: user.credits,
      createdAt: user.toJSON().createdAt,
    };
  }
}
