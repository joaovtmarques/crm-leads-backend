import type { CreateCheckoutCommand } from "./CreateCheckoutCommand";
import type { CreateCheckoutResult } from "./CreateCheckoutResult";

export interface CreateCheckoutUseCase {
  execute(command: CreateCheckoutCommand): Promise<CreateCheckoutResult>;
}
