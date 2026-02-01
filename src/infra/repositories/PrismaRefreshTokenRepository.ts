import { PrismaClient } from "@prisma/client";
import {
  RefreshTokenRecord,
  RefreshTokenRepository,
} from "@/domain/user/repository/RefreshTokenRepository";

export class PrismaRefreshTokenRepository implements RefreshTokenRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(record: RefreshTokenRecord): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        id: record.id,
        userId: record.userId,
        tokenHash: record.tokenHash,
        revoked: record.revoked,
        expiresAt: record.expiresAt,
        createdAt: record.createdAt,
      },
    });
  }

  async findValidByHash(tokenHash: string): Promise<RefreshTokenRecord | null> {
    const now = new Date();

    const found = await this.prisma.refreshToken.findFirst({
      where: {
        tokenHash,
        revoked: false,
        expiresAt: {
          gt: now,
        },
      },
    });

    if (!found) return null;

    return {
      id: found.id,
      userId: found.userId,
      tokenHash: found.tokenHash,
      revoked: found.revoked,
      expiresAt: found.expiresAt,
      createdAt: found.createdAt,
      updatedAt: found.updatedAt,
    };
  }

  async revokeById(id: string): Promise<void> {
    await this.prisma.refreshToken.update({
      where: { id },
      data: {
        revoked: true,
      },
    });
  }

  async revokeAllByUserId(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        revoked: false,
      },
      data: {
        revoked: true,
      },
    });
  }
}
