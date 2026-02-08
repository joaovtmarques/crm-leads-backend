import type {
  ListUsersCommand,
  ListUsersResult,
  ListUsersUseCase,
} from "./ListUsersUseCase";

import type { UserRepository } from "@/domain/user/repository/UserRepository";
import { OnlyAdminsAllowedError } from "@/domain/user/errors/UserAdminErrors";

const toBool = (v: unknown): boolean | undefined => {
  if (v === undefined) return undefined;
  if (v === "true" || v === true) return true;
  if (v === "false" || v === false) return false;
  return undefined;
};

export class ListUsersUseCaseImpl implements ListUsersUseCase {
  constructor(private readonly userRepo: UserRepository) {}

  async execute(command: ListUsersCommand): Promise<ListUsersResult> {
    if (command.requesterRole !== "ADMIN") {
      throw new OnlyAdminsAllowedError();
    }

    const page = Math.max(1, Number(command.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(command.pageSize ?? 20)));

    const { total, rows } = await this.userRepo.list({
      role: command.role,
      active: toBool(command.active),
      q: command.q,
      page,
      pageSize,
    });

    return {
      page,
      pageSize,
      total,
      items: rows.map((u: any) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        phone: u.phone ?? null,
        role: String(u.role),
        active: Boolean(u.active),
        credits: Number(u.credits ?? 0),
        createdAt: new Date(u.createdAt).toISOString(),
      })),
    };
  }
}
