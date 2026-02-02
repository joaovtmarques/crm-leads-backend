import { DomainError } from "@/domain/shared/errors/DomainError";

export class PaymentNotFoundError extends DomainError {
  readonly code = "PAYMENT_NOT_FOUND";

  constructor() {
    super("Pagamento não encontrado.");
  }
}

export class PaymentAlreadyProcessedError extends DomainError {
  readonly code = "PAYMENT_ALREADY_PROCESSED";

  constructor() {
    super("Este pagamento já foi processado.");
  }
}

export class InvalidPaymentStatusError extends DomainError {
  readonly code = "INVALID_PAYMENT_STATUS";

  constructor(status: string) {
    super(`Status de pagamento inválido: ${status}`);
  }
}
