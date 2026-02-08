export class OnlyAdminsAllowedError extends Error {
  constructor() {
    super("Apenas administradores podem realizar esta ação.");
    this.name = "OnlyAdminsAllowedError";
  }
}

export class UserNotFoundError extends Error {
  constructor() {
    super("Usuário não encontrado.");
    this.name = "UserNotFoundError";
  }
}
