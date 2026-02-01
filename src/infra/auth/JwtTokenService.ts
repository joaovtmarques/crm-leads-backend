import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import {
  AccessTokenPayload,
  TokenPair,
  TokenService,
} from "@/domain/user/services/TokenService";

type JwtTokenServiceConfig = {
  accessSecret: string;
  issuer: string;
  audience: string;
  refreshPepper: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
};

export class JwtTokenService implements TokenService {
  private readonly config: JwtTokenServiceConfig;

  constructor(config?: Partial<JwtTokenServiceConfig>) {
    const accessSecret =
      config?.accessSecret ?? process.env.JWT_ACCESS_SECRET ?? "";
    const issuer = config?.issuer ?? process.env.JWT_ISSUER ?? "crm-leads";
    const audience =
      config?.audience ?? process.env.JWT_AUDIENCE ?? "crm-leads-web";
    const refreshPepper =
      config?.refreshPepper ?? process.env.REFRESH_TOKEN_PEPPER ?? "";

    const accessTtlSecondsRaw =
      config?.accessTtlSeconds ??
      Number(process.env.ACCESS_TOKEN_TTL_SECONDS ?? 900);
    const refreshTtlSecondsRaw =
      config?.refreshTtlSeconds ??
      Number(process.env.REFRESH_TOKEN_TTL_SECONDS ?? 604800);

    if (!accessSecret) {
      throw new Error("JWT_ACCESS_SECRET is required.");
    }

    if (!refreshPepper) {
      throw new Error("REFRESH_TOKEN_PEPPER is required.");
    }

    const accessTtlSeconds =
      Number.isFinite(accessTtlSecondsRaw) && accessTtlSecondsRaw > 0
        ? accessTtlSecondsRaw
        : 900;
    const refreshTtlSeconds =
      Number.isFinite(refreshTtlSecondsRaw) && refreshTtlSecondsRaw > 0
        ? refreshTtlSecondsRaw
        : 604800;

    this.config = {
      accessSecret,
      issuer,
      audience,
      refreshPepper,
      accessTtlSeconds,
      refreshTtlSeconds,
    };
  }

  generateTokenPair(payload: AccessTokenPayload): TokenPair {
    const jti = crypto.randomUUID();

    const accessToken = jwt.sign(
      {
        role: payload.role,
      },
      this.config.accessSecret,
      {
        algorithm: "HS256",
        subject: payload.sub,
        issuer: this.config.issuer,
        audience: this.config.audience,
        jwtid: jti,
        expiresIn: this.config.accessTtlSeconds,
      }
    );

    const refreshToken = crypto.randomBytes(64).toString("base64url");

    return {
      accessToken,
      refreshToken,
      accessTokenExpiresInSeconds: this.config.accessTtlSeconds,
      refreshTokenExpiresInSeconds: this.config.refreshTtlSeconds,
    };
  }

  hashRefreshToken(refreshToken: string): string {
    return crypto
      .createHash("sha256")
      .update(`${refreshToken}.${this.config.refreshPepper}`)
      .digest("hex");
  }
}
