export class OnlyAdminsAllowedError extends Error {
  constructor() {
    super("Apenas administradores podem acessar o painel administrativo.");
    this.name = "OnlyAdminsAllowedError";
  }
}
