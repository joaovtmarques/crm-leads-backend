export class CommissionNotFoundError extends Error {
  constructor() {
    super("Comissão não encontrada.");
    this.name = "CommissionNotFoundError";
  }
}

export class WithdrawalNotFoundError extends Error {
  constructor() {
    super("Saque não encontrado.");
    this.name = "WithdrawalNotFoundError";
  }
}

export class InsufficientAffiliateBalanceError extends Error {
  constructor() {
    super("Saldo insuficiente do afiliado.");
    this.name = "InsufficientAffiliateBalanceError";
  }
}
