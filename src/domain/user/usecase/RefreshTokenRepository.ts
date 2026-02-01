export type RefreshTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  revoked: boolean;
  expiresAt: Date;
  createdAt: Date;
  updatedAt?: Date;
};

export interface RefreshTokenRepository {
  create(record: RefreshTokenRecord): Promise<void>;
  findValidByHash(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeById(id: string): Promise<void>;
  revokeAllByUserId(userId: string): Promise<void>;
}
