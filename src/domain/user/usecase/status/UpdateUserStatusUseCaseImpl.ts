import type {
  UpdateUserStatusCommand,
  UpdateUserStatusResult,
  UpdateUserStatusUseCase,
} from "./UpdateUserStatusUseCase";

import type { UserRepository } from "@/domain/user/repository/UserRepository";
import {
  OnlyAdminsAllowedError,
  UserNotFoundError,
} from "@/domain/user/errors/UserAdminErrors";

export class UpdateUserStatusUseCaseImpl implements UpdateUserStatusUseCase {
  constructor(private readonly userRepo: UserRepository) {}

  async execute(
    command: UpdateUserStatusCommand
  ): Promise<UpdateUserStatusResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const found = await this.userRepo.findById(command.userId);
    if (!found) throw new UserNotFoundError();

    const updated = await this.userRepo.updateActive(
      command.userId,
      command.active
    );

    return {
      id: updated.id,
      active: Boolean(updated.active),
    };
  }
}
