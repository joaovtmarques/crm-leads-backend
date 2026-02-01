import crypto from "node:crypto";
import { RefreshTokenInvalidError } from "../../errors/AuthErrors";
import { TokenService } from "../../services/TokenService";
import { RefreshTokenRepository } from "../../repository/RefreshTokenRepository";
import { UserRepository } from "../../repository/UserRepository";
import type { RefreshSessionCommand } from "./RefreshSessionCommand";
import type { RefreshSessionResult } from "./RefreshSessionResult";
import type { RefreshSessionUseCase } from "./RefreshSessionUseCase";

export class RefreshSessionUseCaseImpl implements RefreshSessionUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  async execute(input: RefreshSessionCommand): Promise<RefreshSessionResult> {
    const refreshToken = input.refreshToken?.trim();
    if (!refreshToken) throw new RefreshTokenInvalidError();

    const tokenHash = this.tokenService.hashRefreshToken(refreshToken);

    const stored = await this.refreshTokenRepository.findValidByHash(tokenHash);
    if (!stored) throw new RefreshTokenInvalidError();

    if (stored.revoked) throw new RefreshTokenInvalidError();
    if (stored.expiresAt.getTime() <= Date.now())
      throw new RefreshTokenInvalidError();

    const user = await this.userRepository.findById(stored.userId);
    if (!user || !user.active) throw new RefreshTokenInvalidError();

    await this.refreshTokenRepository.revokeById(stored.id);

    const tokenPair = this.tokenService.generateTokenPair({
      sub: user.id,
      role: user.role,
    });

    const newHash = this.tokenService.hashRefreshToken(tokenPair.refreshToken);

    await this.refreshTokenRepository.create({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash: newHash,
      revoked: false,
      expiresAt: new Date(
        Date.now() + tokenPair.refreshTokenExpiresInSeconds * 1000
      ),
      createdAt: new Date(),
    });

    return tokenPair;
  }
}
