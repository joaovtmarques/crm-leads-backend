import type { RefreshSessionCommand } from "./RefreshSessionCommand";
import type { RefreshSessionResult } from "./RefreshSessionResult";

export interface RefreshSessionUseCase {
  execute(input: RefreshSessionCommand): Promise<RefreshSessionResult>;
}
