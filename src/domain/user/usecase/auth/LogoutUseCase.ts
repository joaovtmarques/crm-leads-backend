import type { LogoutCommand } from "./LogoutCommand";

export interface LogoutUseCase {
  execute(input: LogoutCommand): Promise<void>;
}
