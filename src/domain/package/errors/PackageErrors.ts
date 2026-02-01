import { DomainError } from "../../shared/errors/DomainError";

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}

export class InvalidPackageLeadsError extends DomainError {
  readonly code = "INVALID_PACKAGE_LEADS";

  constructor(field: string, value: number) {
    super(`Valor inválido para ${field}: ${value}.`);
  }
}

export class PackageNotFoundError extends DomainError {
  readonly code = "PACKAGE_NOT_FOUND";

  constructor(packageId: string) {
    super(`Pacote não encontrado: ${packageId}.`);
  }
}
