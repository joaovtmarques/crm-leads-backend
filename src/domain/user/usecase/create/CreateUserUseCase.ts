import type { CreateUserCommand } from "./CreateUserCommand";
import type { CreateUserResult } from "./CreateUserResult";

export interface CreateUserUseCase {
  execute(input: CreateUserCommand): Promise<CreateUserResult>;
}
