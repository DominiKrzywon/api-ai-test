import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { LoginRequest, RefreshTokenRequest, SignupRequest } from '../types/auth';

const SIGNIN_ENDPOINT = '/api/v1/users/signin';
const SIGNUP_ENDPOINT = '/api/v1/users/signup';
const REFRESH_ENDPOINT = '/api/v1/users/refresh';
const LOGOUT_ENDPOINT = '/api/v1/users/logout';

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  async signUp(user: SignupRequest): Promise<APIResponse> {
    return this.request.post(SIGNUP_ENDPOINT, {
      data: user,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async signIn(credentials: LoginRequest): Promise<APIResponse> {
    return this.request.post(SIGNIN_ENDPOINT, {
      data: credentials,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async refreshTokens(refreshToken: string): Promise<APIResponse> {
    const request: RefreshTokenRequest = { refreshToken };

    return this.request.post(REFRESH_ENDPOINT, {
      data: request,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async refreshTokensWithoutValue(): Promise<APIResponse> {
    return this.request.post(REFRESH_ENDPOINT, {
      data: {},
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async logout(token: string): Promise<APIResponse> {
    return this.request.post(LOGOUT_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async logoutWithoutAuth(): Promise<APIResponse> {
    return this.request.post(LOGOUT_ENDPOINT);
  }

  async logoutWithInvalidToken(): Promise<APIResponse> {
    return this.request.post(LOGOUT_ENDPOINT, {
      headers: {
        Authorization: 'Bearer invalid.invalid.invalid',
      },
    });
  }
}
