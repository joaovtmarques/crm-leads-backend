import type { ListPackagesCommand } from "./ListPackagesCommand";
import type { ListPackagesResult } from "./ListPackagesResult";

export interface ListPackagesUseCase {
  execute(command: ListPackagesCommand): Promise<ListPackagesResult>;
}
