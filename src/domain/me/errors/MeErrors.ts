export class OnlyConsultantsAllowedError extends Error {
  constructor() {
    super("Apenas consultores podem acessar o painel do cliente.");
    this.name = "OnlyConsultantsAllowedError";
  }
}
