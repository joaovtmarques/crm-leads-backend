import { DomainError } from "../../shared/errors/DomainError";

export class InvalidCredentialsError extends DomainError {
  readonly code = "INVALID_CREDENTIALS";

  constructor() {
    super("Credenciais inválidas.");
  }
}

export class RefreshTokenInvalidError extends DomainError {
  readonly code = "REFRESH_TOKEN_INVALID";

  constructor() {
    super("Sessão inválida. Faça login novamente.");
  }
}
