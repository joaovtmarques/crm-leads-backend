import { LogoutUseCaseImpl } from "./LogoutUseCaseImpl";
import { InMemoryRefreshTokenRepository } from "./__tests__/InMemoryRefreshTokenRepository";
import { FakeTokenService } from "./__tests__/FakeTokenService";

describe("LogoutUseCaseImpl", () => {
  it("should revoke refresh token when it exists", async () => {
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LogoutUseCaseImpl(refreshTokenRepository, tokenService);

    const refreshToken = "refresh.user-1.token";
    const hash = tokenService.hashRefreshToken(refreshToken);

    await refreshTokenRepository.create({
      id: "rt-1",
      userId: "user-1",
      tokenHash: hash,
      revoked: false,
      expiresAt: new Date(Date.now() + 60_000),
      createdAt: new Date(),
    });

    await useCase.execute({ refreshToken });

    const stored = refreshTokenRepository.getAll();
    expect(stored).toHaveLength(1);
    expect(stored[0].revoked).toBe(true);
  });

  it("should do nothing when refresh token is not found", async () => {
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LogoutUseCaseImpl(refreshTokenRepository, tokenService);

    await expect(
      useCase.execute({ refreshToken: "refresh.invalid" })
    ).resolves.toBeUndefined();
  });

  it("should do nothing when refresh token is empty", async () => {
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LogoutUseCaseImpl(refreshTokenRepository, tokenService);

    await expect(
      useCase.execute({ refreshToken: "" })
    ).resolves.toBeUndefined();
  });
});
