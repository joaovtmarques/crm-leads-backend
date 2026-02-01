import { DomainError } from "../../shared/errors/DomainError";

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}

export class InvalidMoneyAmountError extends DomainError {
  readonly code = "INVALID_MONEY_AMOUNT";

  constructor(amountCents: number) {
    super(`Valor monetário inválido (em centavos): ${amountCents}.`);
  }
}
