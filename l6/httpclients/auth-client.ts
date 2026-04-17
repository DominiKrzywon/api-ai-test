import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { LoginRequest, SignupRequest } from '../types/auth';

const SIGNIN_ENDPOINT = '/api/v1/users/signin';
const SIGNUP_ENDPOINT = '/api/v1/users/signup';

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
}
