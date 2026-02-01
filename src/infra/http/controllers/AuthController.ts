import { Request, Response } from "express";
import { DomainError } from "@/domain/shared/errors/DomainError";
import type { LoginUseCaseImpl } from "@/domain/user/usecase/auth/LoginUseCaseImpl";
import type { RefreshSessionUseCaseImpl } from "@/domain/user/usecase/auth/RefreshSessionUseCaseImpl";
import type { LogoutUseCaseImpl } from "@/domain/user/usecase/auth/LogoutUseCaseImpl";

const REFRESH_COOKIE_NAME = "refreshToken";

export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCaseImpl,
    private readonly refreshUseCase: RefreshSessionUseCaseImpl,
    private readonly logoutUseCase: LogoutUseCaseImpl
  ) {}

  login = async (req: Request, res: Response): Promise<Response> => {
    try {
      const { email, password } = req.body;

      const result = await this.loginUseCase.execute({
        email,
        password,
      });

      this.setRefreshCookie(
        res,
        result.refreshToken,
        result.refreshTokenExpiresInSeconds
      );

      return res.status(200).json({
        accessToken: result.accessToken,
        expiresIn: result.accessTokenExpiresInSeconds,
      });
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  refresh = async (req: Request, res: Response): Promise<Response> => {
    try {
      const refreshToken = req.cookies[REFRESH_COOKIE_NAME];

      const result = await this.refreshUseCase.execute({
        refreshToken,
      });

      this.setRefreshCookie(
        res,
        result.refreshToken,
        result.refreshTokenExpiresInSeconds
      );

      return res.status(200).json({
        accessToken: result.accessToken,
        expiresIn: result.accessTokenExpiresInSeconds,
      });
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  logout = async (req: Request, res: Response): Promise<Response> => {
    try {
      const refreshToken = req.cookies[REFRESH_COOKIE_NAME];

      await this.logoutUseCase.execute({
        refreshToken,
      });

      this.clearRefreshCookie(res);

      return res.status(204).send();
    } catch (error) {
      return this.handleError(error, res);
    }
  };

  private setRefreshCookie(
    res: Response,
    token: string,
    ttlSeconds: number
  ): void {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/auth",
      maxAge: ttlSeconds * 1000,
    });
  }

  private clearRefreshCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      path: "/auth",
    });
  }

  private handleError(error: unknown, res: Response): Response {
    if (error instanceof DomainError) {
      return res.status(401).json({
        code: error.code,
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Erro interno do servidor.",
    });
  }
}
