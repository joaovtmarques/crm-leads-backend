export type AccessTokenPayload = {
  sub: string;
  role: string;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresInSeconds: number;
  refreshTokenExpiresInSeconds: number;
};

export interface TokenService {
  generateTokenPair(payload: AccessTokenPayload): TokenPair;
  hashRefreshToken(refreshToken: string): string;
}
