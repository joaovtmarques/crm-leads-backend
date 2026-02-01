import { DomainError } from "../../shared/errors/DomainError";

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}

export class InvalidMoneyAmountError extends DomainError {
  readonly code = "INVALID_MONEY_AMOUNT";

  constructor(amount: number) {
    super(`Valor monetário inválido: ${amount}.`);
  }
}

export class AffiliateNotFoundError extends DomainError {
  readonly code = "AFFILIATE_NOT_FOUND";

  constructor(affiliateId: string) {
    super(`Afiliado não encontrado: ${affiliateId}.`);
  }
}
