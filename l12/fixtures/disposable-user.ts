import type { APIRequestContext } from '@playwright/test';
import { expect, test as adminTest } from './authenticated-admin';
import { UserGenerator } from '../generator/user-generator';
import { AuthClient } from '../httpclients/auth-client';
import { UsersClient } from '../httpclients/users-client';
import type { LoginResponse, SignupRequest } from '../types/auth';

interface DisposableUser {
  user: SignupRequest;
  token: string;
}

const test = adminTest.extend<{ disposableUser: DisposableUser; otherDisposableUser: DisposableUser }>({
  disposableUser: async ({ request, adminToken }, use) => {
    await withDisposableUser(request, adminToken, use);
  },
  otherDisposableUser: async ({ request, adminToken }, use) => {
    await withDisposableUser(request, adminToken, use);
  },
});

async function withDisposableUser(
  request: APIRequestContext,
  adminToken: string,
  use: (user: DisposableUser) => Promise<void>,
): Promise<void> {
  const auth = new AuthClient(request);
  const users = new UsersClient(request);
  const user = UserGenerator.generateUser();
  const signup = await auth.signUp(user);
  expect(signup.status(), 'Create disposable user').toBe(201);

  try {
    const login = await auth.signIn({ username: user.username, password: user.password });
    expect(login.status(), 'Sign in as disposable user').toBe(200);
    const { token, roles } = (await login.json()) as LoginResponse;
    expect(roles).toContain('ROLE_CLIENT');
    await use({ user, token });
  } finally {
    const cleanup = await users.deleteUser(user.username, adminToken);
    expect([204, 404], 'Disposable user cleanup status').toContain(cleanup.status());
  }
}

export { expect, test };
