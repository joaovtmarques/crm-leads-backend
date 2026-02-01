import type { LoginCommand } from "./LoginCommand";
import type { LoginResult } from "./LoginResult";

export interface LoginUseCase {
  execute(input: LoginCommand): Promise<LoginResult>;
}
