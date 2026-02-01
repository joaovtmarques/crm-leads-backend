import { DomainError } from "../../shared/errors/DomainError";

export class RequiredFieldError extends DomainError {
  readonly code = "REQUIRED_FIELD";

  constructor(field: string) {
    super(`O campo ${field} é obrigatório.`);
  }
}

export class InvalidPurchaseRemainingError extends DomainError {
  readonly code = "INVALID_PURCHASE_REMAINING";

  constructor(remaining: number) {
    super(`Quantidade restante inválida na compra: ${remaining}.`);
  }
}

export class PurchaseNotFoundError extends DomainError {
  readonly code = "PURCHASE_NOT_FOUND";

  constructor(purchaseId: string) {
    super(`Compra não encontrada: ${purchaseId}.`);
  }
}
