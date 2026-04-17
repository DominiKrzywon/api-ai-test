import type { APIRequestContext, APIResponse } from '@playwright/test';

const USERS_ME_ENDPOINT = '/api/v1/users/me';
const USERS_ENDPOINT = '/api/v1/users';

export class UsersClient {
  constructor(private readonly request: APIRequestContext) {}

  async getMe(token: string): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getMeWithInvalidToken(): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT, {
      headers: {
        Authorization: 'Bearer invalid.invalid.invalid',
      },
    });
  }

  async getMeWithoutAuth(): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT);
  }

  async forgetUser(username: string, token: string): Promise<APIResponse> {
    return this.request.delete(`${USERS_ENDPOINT}/${username}/right-to-be-forgotten`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
