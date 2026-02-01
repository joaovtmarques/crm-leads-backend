import { DomainError } from "../../shared/errors/DomainError";

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}

export class ConsultantNotFoundError extends DomainError {
  readonly code = "CONSULTANT_NOT_FOUND";

  constructor(consultantId: string) {
    super(`Consultor não encontrado: ${consultantId}.`);
  }
}
