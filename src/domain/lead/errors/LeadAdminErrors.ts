export class OnlyAdminsAllowedError extends Error {
  constructor() {
    super("Apenas administradores podem realizar esta ação.");
    this.name = "OnlyAdminsAllowedError";
  }
}
