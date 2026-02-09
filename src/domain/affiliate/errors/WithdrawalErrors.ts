import { DomainError } from "@/domain/shared/errors/DomainError";

export class WithdrawalError extends DomainError {
  readonly code = "WITHDRAWAL_ERROR";

  constructor() {
    super("Erro na solicitação de retirada.");
  }
}

export class UnauthorizedWithdrawalActionError extends DomainError {
  readonly code = "UNAUTHORIZED_WITHDRAWAL_ACTION";

  constructor() {
    super("Ação de retirada não autorizada.");
  }
}

export class AffiliateProfileNotFoundError extends DomainError {
  readonly code = "AFFILIATE_PROFILE_NOT_FOUND";

  constructor() {
    super("Afiliado não encontrado.");
  }
}

export class WithdrawalNotFoundError extends DomainError {
  readonly code = "WITHDRAWAL_NOT_FOUND";

  constructor() {
    super("Solicitação de retirada não encontrada.");
  }
}

export class WithdrawalInvalidStatusError extends DomainError {
  readonly code = "WITHDRAWAL_INVALID_STATUS";

  constructor() {
    super("Status inválido para esta ação.");
  }
}

export class InsufficientAffiliateBalanceError extends DomainError {
  readonly code = "INSUFFICIENT_AFFILIATE_BALANCE";

  constructor() {
    super("Saldo insuficiente para realizar esta retirada.");
  }
}
