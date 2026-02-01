import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { RefreshSessionUseCaseImpl } from "./RefreshSessionUseCaseImpl";
import { InMemoryUserRepository } from "../__tests__/ImMemoryUserRepository";
import { InMemoryRefreshTokenRepository } from "./__tests__/InMemoryRefreshTokenRepository";
import { FakeTokenService } from "./__tests__/FakeTokenService";
import { User } from "../../model/User";
import { UserRole } from "../../enums/UserRole";
import { RefreshTokenInvalidError } from "../../errors/AuthErrors";

describe("RefreshSessionUseCaseImpl", () => {
  it("should rotate refresh token and issue a new token pair", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService({
      accessTokenExpiresInSeconds: 900,
      refreshTokenExpiresInSeconds: 7 * 24 * 60 * 60,
    });

    const useCase = new RefreshSessionUseCaseImpl(
      userRepository,
      refreshTokenRepository,
      tokenService
    );

    const passwordHash = await bcrypt.hash("123456", 10);

    const user = User.create({
      id: "user-1",
      name: "João",
      email: "joao@email.com",
      password: passwordHash,
      phone: "11999999999",
      role: UserRole.ADMIN,
      credits: 0,
    });

    await userRepository.create(user);

    const oldRefreshToken = `refresh.user-1.${crypto.randomUUID()}`;
    const oldHash = tokenService.hashRefreshToken(oldRefreshToken);

    await refreshTokenRepository.create({
      id: "rt-1",
      userId: "user-1",
      tokenHash: oldHash,
      revoked: false,
      expiresAt: new Date(Date.now() + 60_000),
      createdAt: new Date(),
    });

    const output = await useCase.execute({ refreshToken: oldRefreshToken });

    expect(output.accessToken).toContain("access.user-1.ADMIN");
    expect(output.refreshToken).toContain("refresh.user-1");

    const stored = refreshTokenRepository.getAll();
    expect(stored).toHaveLength(2);

    const oldRecord = stored.find((x) => x.id === "rt-1");
    expect(oldRecord?.revoked).toBe(true);

    const newHash = tokenService.hashRefreshToken(output.refreshToken);
    const newRecord = stored.find((x) => x.tokenHash === newHash);
    expect(newRecord).toBeTruthy();
    expect(newRecord?.revoked).toBe(false);
  });

  it("should throw RefreshTokenInvalidError when token does not exist", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new RefreshSessionUseCaseImpl(
      userRepository,
      refreshTokenRepository,
      tokenService
    );

    await expect(
      useCase.execute({ refreshToken: "refresh.invalid" })
    ).rejects.toBeInstanceOf(RefreshTokenInvalidError);
  });

  it("should throw RefreshTokenInvalidError when token is revoked", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new RefreshSessionUseCaseImpl(
      userRepository,
      refreshTokenRepository,
      tokenService
    );

    const user = User.create({
      id: "user-1",
      name: "João",
      email: "joao@email.com",
      password: "hash",
      phone: "11999999999",
      role: UserRole.CONSULTANT,
      credits: 0,
    });

    await userRepository.create(user);

    const refreshToken = "refresh.user-1.token";
    const hash = tokenService.hashRefreshToken(refreshToken);

    await refreshTokenRepository.create({
      id: "rt-1",
      userId: "user-1",
      tokenHash: hash,
      revoked: true,
      expiresAt: new Date(Date.now() + 60_000),
      createdAt: new Date(),
    });

    await expect(useCase.execute({ refreshToken })).rejects.toBeInstanceOf(
      RefreshTokenInvalidError
    );
  });

  it("should throw RefreshTokenInvalidError when token is expired", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new RefreshSessionUseCaseImpl(
      userRepository,
      refreshTokenRepository,
      tokenService
    );

    const user = User.create({
      id: "user-1",
      name: "João",
      email: "joao@email.com",
      password: "hash",
      phone: "11999999999",
      role: UserRole.CONSULTANT,
      credits: 0,
    });

    await userRepository.create(user);

    const refreshToken = "refresh.user-1.token";
    const hash = tokenService.hashRefreshToken(refreshToken);

    await refreshTokenRepository.create({
      id: "rt-1",
      userId: "user-1",
      tokenHash: hash,
      revoked: false,
      expiresAt: new Date(Date.now() - 1000),
      createdAt: new Date(),
    });

    await expect(useCase.execute({ refreshToken })).rejects.toBeInstanceOf(
      RefreshTokenInvalidError
    );
  });

  it("should throw RefreshTokenInvalidError when user is inactive", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new RefreshSessionUseCaseImpl(
      userRepository,
      refreshTokenRepository,
      tokenService
    );

    const user = User.create({
      id: "user-1",
      name: "João",
      email: "joao@email.com",
      password: "hash",
      phone: "11999999999",
      role: UserRole.CONSULTANT,
      credits: 0,
      active: false,
    });

    await userRepository.create(user);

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

    await expect(useCase.execute({ refreshToken })).rejects.toBeInstanceOf(
      RefreshTokenInvalidError
    );
  });
});
