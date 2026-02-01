import { TokenService } from "../../services/TokenService";
import { RefreshTokenRepository } from "../../repository/RefreshTokenRepository";
import type { LogoutCommand } from "./LogoutCommand";
import type { LogoutUseCase } from "./LogoutUseCase";

export class LogoutUseCaseImpl implements LogoutUseCase {
  constructor(
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  async execute(input: LogoutCommand): Promise<void> {
    const refreshToken = input.refreshToken?.trim();
    if (!refreshToken) return;

    const tokenHash = this.tokenService.hashRefreshToken(refreshToken);
    const stored = await this.refreshTokenRepository.findValidByHash(tokenHash);
    if (!stored) return;

    await this.refreshTokenRepository.revokeById(stored.id);
  }
}
