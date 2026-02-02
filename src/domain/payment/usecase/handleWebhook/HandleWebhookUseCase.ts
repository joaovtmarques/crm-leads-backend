import type { HandleWebhookCommand } from "./HandleWebhookCommand";
import type { HandleWebhookResult } from "./HandleWebHookResult";

export interface HandleWebhookUseCase {
  execute(command: HandleWebhookCommand): Promise<HandleWebhookResult>;
}
