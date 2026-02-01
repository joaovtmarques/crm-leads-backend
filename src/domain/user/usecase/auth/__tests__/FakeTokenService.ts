import crypto from "node:crypto";
import {
  AccessTokenPayload,
  TokenPair,
  TokenService,
} from "../../../services/TokenService";

type FakeTokenServiceOptions = {
  accessTokenExpiresInSeconds?: number;
  refreshTokenExpiresInSeconds?: number;
};

export class FakeTokenService implements TokenService {
  private accessTtl: number;
  private refreshTtl: number;

  constructor(options?: FakeTokenServiceOptions) {
    this.accessTtl = options?.accessTokenExpiresInSeconds ?? 15 * 60; // 15 min
    this.refreshTtl = options?.refreshTokenExpiresInSeconds ?? 7 * 24 * 60 * 60; // 7 days
  }

  generateTokenPair(payload: AccessTokenPayload): TokenPair {
    const accessToken = `access.${payload.sub}.${payload.role}.${crypto.randomUUID()}`;
    const refreshToken = `refresh.${payload.sub}.${crypto.randomUUID()}`;

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresInSeconds: this.accessTtl,
      refreshTokenExpiresInSeconds: this.refreshTtl,
    };
  }

  hashRefreshToken(refreshToken: string): string {
    return crypto.createHash("sha256").update(refreshToken).digest("hex");
  }
}
