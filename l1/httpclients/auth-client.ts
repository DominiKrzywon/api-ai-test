import type { Page } from '@playwright/test';
import type { LoginRequest } from '../types/auth';
import type { HttpResponse } from '../types/http';

const SIGNIN_ENDPOINT = '/api/v1/users/signin';

export class AuthClient {
  constructor(private readonly page: Page) {}

  async signIn(credentials: LoginRequest): Promise<HttpResponse> {
    return this.page.evaluate(async ({ endpoint, requestBody }) => {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      return {
        status: response.status,
        headers: Object.fromEntries(response.headers.entries()),
        body: await response.text(),
      };
    }, {
      endpoint: SIGNIN_ENDPOINT,
      requestBody: credentials,
    });
  }
}
