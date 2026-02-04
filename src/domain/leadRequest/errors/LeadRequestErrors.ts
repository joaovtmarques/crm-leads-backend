import { DomainError } from "@/domain/shared/errors/DomainError";

export class LeadRequestError extends DomainError {
  readonly code = "LEAD_REQUEST_ERROR";

  constructor() {
    super("Erro na solicitação de lead.");
  }
}

export class UnauthorizedLeadRequestActionError extends DomainError {
  readonly code = "UNAUTHORIZED_LEAD_REQUEST_ACTION";

  constructor() {
    super("Ação de solicitação de lead não autorizada");
  }
}

export class LeadNotFoundError extends DomainError {
  readonly code = "LEAD_NOT_FOUND";

  constructor() {
    super("Lead não encontrado.");
  }
}

export class LeadNotAvailableError extends DomainError {
  readonly code = "LEAD_NOT_AVAILABLE";

  constructor() {
    super("Lead não está disponível para solicitação.");
  }
}

export class DuplicateLeadRequestItemError extends DomainError {
  readonly code = "DUPLICATE_LEAD_REQUEST_ITEM";

  constructor() {
    super("Lead já foi solicitado.");
  }
}

export class LeadRequestNotFoundError extends DomainError {
  readonly code = "LEAD_REQUEST_NOT_FOUND";

  constructor() {
    super("Solicitação de lead não encontrada.");
  }
}

export class LeadRequestInvalidStatusError extends DomainError {
  readonly code = "LEAD_REQUEST_INVALID_STATUS";

  constructor() {
    super("Status inválido para esta ação.");
  }
}

export class NotEnoughCreditsError extends DomainError {
  readonly code = "NOT_ENOUGH_CREDITS";

  constructor() {
    super("Créditos insuficientes para aprovar esta solicitação.");
  }
}
