import type { APIRequestContext, APIResponse } from '@playwright/test';

const USERS_ME_ENDPOINT = '/api/v1/users/me';
const INVALID_JWT = 'invalid.invalid.invalid';

export class UsersClient {
  constructor(private readonly request: APIRequestContext) {}

  async getMe(token: string): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT, {
      headers: this.bearerAuth(token),
    });
  }

  async getMeWithoutAuth(): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT);
  }

  async getMeWithInvalidToken(): Promise<APIResponse> {
    return this.getMe(INVALID_JWT);
  }

  async forgetUser(username: string, token: string): Promise<APIResponse> {
    const encodedUsername = encodeURIComponent(username);

    return this.request.delete(`/api/v1/users/${encodedUsername}/right-to-be-forgotten`, {
      headers: this.bearerAuth(token),
    });
  }

  private bearerAuth(token: string): Record<string, string> {
    return {
      Authorization: `Bearer ${token}`,
    };
  }
}
