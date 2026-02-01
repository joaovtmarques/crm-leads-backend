import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { InvalidCredentialsError } from "../../errors/AuthErrors";
import { TokenService } from "../../services/TokenService";
import { RefreshTokenRepository } from "../../repository/RefreshTokenRepository";
import { UserRepository } from "../../repository/UserRepository";
import type { LoginCommand } from "./LoginCommand";
import type { LoginResult } from "./LoginResult";
import type { LoginUseCase } from "./LoginUseCase";

export class LoginUseCaseImpl implements LoginUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  async execute(input: LoginCommand): Promise<LoginResult> {
    const email = input.email?.trim().toLowerCase();
    const password = input.password ?? "";

    if (!email || !password) {
      throw new InvalidCredentialsError();
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user || !user.active) {
      throw new InvalidCredentialsError();
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new InvalidCredentialsError();
    }

    const tokenPair = this.tokenService.generateTokenPair({
      sub: user.id,
      role: user.role,
    });

    const refreshTokenHash = this.tokenService.hashRefreshToken(
      tokenPair.refreshToken
    );

    await this.refreshTokenRepository.create({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash: refreshTokenHash,
      revoked: false,
      expiresAt: new Date(
        Date.now() + tokenPair.refreshTokenExpiresInSeconds * 1000
      ),
      createdAt: new Date(),
    });

    return tokenPair;
  }
}
