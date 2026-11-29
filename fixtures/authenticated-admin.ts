import { expect, test as base } from '@playwright/test';
import { AuthClient } from '../httpclients/auth-client';
import type { LoginResponse } from '../types/auth';

const test = base.extend<{ adminToken: string }>({
  adminToken: async ({ request, baseURL }, use) => {
    if (!baseURL) {
      throw new Error('The admin project requires a baseURL');
    }

    const courseOrigin = new URL(process.env.API_BASE_URL ?? 'https://awesome.byst.re').origin;
    const adminOrigin = new URL(baseURL).origin;
    if (adminOrigin === courseOrigin || adminOrigin === 'https://awesome.byst.re') {
      throw new Error('ADMIN_API_BASE_URL must target a separate admin environment');
    }

    const username = process.env.ADMIN_API_LOGIN_USERNAME;
    const password = process.env.ADMIN_API_LOGIN_PASSWORD;
    if (!username || !password) {
      throw new Error('Set ADMIN_API_LOGIN_USERNAME and ADMIN_API_LOGIN_PASSWORD for the admin project');
    }

    const authClient = new AuthClient(request);
    const response = await authClient.signIn({ username, password });
    expect(response.status(), 'Admin sign-in status').toBe(200);

    const session = (await response.json()) as LoginResponse;
    expect(session.roles).toContain('ROLE_ADMIN');
    expect(typeof session.token).toBe('string');
    expect(session.token.length).toBeGreaterThan(0);

    await use(session.token);
  },
});

export { expect, test };
