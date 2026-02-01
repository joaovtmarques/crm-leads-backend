import bcrypt from "bcryptjs";
import { InMemoryUserRepository } from "../__tests__/ImMemoryUserRepository";
import { InMemoryRefreshTokenRepository } from "./__tests__/InMemoryRefreshTokenRepository";
import { FakeTokenService } from "./__tests__/FakeTokenService";
import { LoginUseCaseImpl } from "./LoginUseCaseImpl";
import { User } from "@/domain/user/model/User";
import { UserRole } from "@/domain/user/enums/UserRole";
import { InvalidCredentialsError } from "@/domain/user/errors/AuthErrors";

describe("LoginUseCase", () => {
  it("should login and issue access/refresh tokens (refresh stored as hash)", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LoginUseCaseImpl(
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
      role: UserRole.CONSULTANT,
      credits: 0,
    });

    await userRepository.create(user);

    const output = await useCase.execute({
      email: "JOAO@EMAIL.COM",
      password: "123456",
    });

    expect(output.accessToken).toContain("access.user-1");
    expect(output.refreshToken).toContain("refresh.user-1");
    expect(output.accessTokenExpiresInSeconds).toBeGreaterThan(0);
    expect(output.refreshTokenExpiresInSeconds).toBeGreaterThan(0);

    const stored = refreshTokenRepository.getAll();
    expect(stored).toHaveLength(1);

    const hashed = tokenService.hashRefreshToken(output.refreshToken);
    expect(stored[0].tokenHash).toBe(hashed);
    expect(stored[0].revoked).toBe(false);
  });

  it("should throw InvalidCredentialsError for wrong password", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LoginUseCaseImpl(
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
      role: UserRole.CONSULTANT,
      credits: 0,
    });

    await userRepository.create(user);

    await expect(
      useCase.execute({
        email: "joao@email.com",
        password: "wrong",
      })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("should throw InvalidCredentialsError for non-existing user", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LoginUseCaseImpl(
      userRepository,
      refreshTokenRepository,
      tokenService
    );

    await expect(
      useCase.execute({
        email: "notfound@email.com",
        password: "123456",
      })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });

  it("should not allow login when user is inactive", async () => {
    const userRepository = new InMemoryUserRepository();
    const refreshTokenRepository = new InMemoryRefreshTokenRepository();
    const tokenService = new FakeTokenService();
    const useCase = new LoginUseCaseImpl(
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
      role: UserRole.CONSULTANT,
      credits: 0,
      active: false,
    });

    await userRepository.create(user);

    await expect(
      useCase.execute({
        email: "joao@email.com",
        password: "123456",
      })
    ).rejects.toBeInstanceOf(InvalidCredentialsError);
  });
});
