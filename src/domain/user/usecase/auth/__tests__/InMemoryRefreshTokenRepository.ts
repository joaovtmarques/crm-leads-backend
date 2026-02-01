import {
  RefreshTokenRecord,
  RefreshTokenRepository,
} from "../../../repository/RefreshTokenRepository";

export class InMemoryRefreshTokenRepository implements RefreshTokenRepository {
  private items: RefreshTokenRecord[] = [];

  async create(record: RefreshTokenRecord): Promise<void> {
    this.items.push(record);
  }

  async findValidByHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const found = this.items.find((item) => item.tokenHash === tokenHash);
    return found ?? null;
  }

  async revokeById(id: string): Promise<void> {
    const index = this.items.findIndex((item) => item.id === id);
    if (index === -1) return;
    this.items[index] = {
      ...this.items[index],
      revoked: true,
      updatedAt: new Date(),
    };
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    this.items = this.items.map((item) => {
      if (item.userId !== userId) return item;
      return { ...item, revoked: true, updatedAt: new Date() };
    });
  }

  getAll(): RefreshTokenRecord[] {
    return [...this.items];
  }
}
