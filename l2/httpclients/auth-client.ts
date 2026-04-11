import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { LoginRequest } from '../types/auth';

const SIGNIN_ENDPOINT = '/api/v1/users/signin';

export class AuthClient {
  constructor(private readonly request: APIRequestContext) {}

  async signIn(credentials: LoginRequest): Promise<APIResponse> {
    return this.request.post(SIGNIN_ENDPOINT, {
      data: credentials,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
