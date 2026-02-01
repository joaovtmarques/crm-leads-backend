import { SystemConfig } from "../model/SystemConfig";

export interface SystemConfigRepository {
  get(): Promise<SystemConfig | null>;
  save(config: SystemConfig): Promise<void>;
}
