import { DomainError } from "../../shared/errors/DomainError";

export class InvalidCreditAmountError extends DomainError {
  readonly code = "INVALID_CREDIT_AMOUNT";

  constructor(amount: number) {
    super(`Quantidade inválida de créditos: ${amount}.`);
  }
}

export class InsufficientCreditsError extends DomainError {
  readonly code = "INSUFFICIENT_CREDITS";

  constructor() {
    super("O usuário não possui créditos suficientes.");
  }
}

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}

export class EmailAlreadyInUseError extends DomainError {
  readonly code = "EMAIL_ALREADY_IN_USE";

  constructor(email: string) {
    super(`O e-mail ${email} já está em uso.`);
  }
}

export class UserNotFoundError extends DomainError {
  readonly code = "USER_NOT_FOUND";

  constructor(userId: string) {
    super(`Usuário não encontrado: ${userId}.`);
  }
}
