import { DomainError } from "../../shared/errors/DomainError";

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}
