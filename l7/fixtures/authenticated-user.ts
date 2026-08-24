import { expect, test as base } from '@playwright/test';
import { UserGenerator } from '../generator/user-generator';
import { AuthClient } from '../httpclients/auth-client';
import { UsersClient } from '../httpclients/users-client';
import type { LoginRequest, LoginResponse, SignupRequest } from '../types/auth';

export interface AuthenticatedUser {
  user: SignupRequest;
  token: string;
  refreshToken: string;
}

interface AuthenticatedUserFixtures {
  authenticatedUser: AuthenticatedUser;
}

const test = base.extend<AuthenticatedUserFixtures>({
  authenticatedUser: async ({ request }, use) => {
    const authClient = new AuthClient(request);
    const usersClient = new UsersClient(request);
    const user = UserGenerator.generateUser();

    await registerUser(authClient, user);
    const loginResponse = await loginUser(authClient, {
      username: user.username,
      password: user.password,
    });

    await use({
      user,
      token: loginResponse.token,
      refreshToken: loginResponse.refreshToken,
    });

    await forgetUser(usersClient, user.username, loginResponse.token);
  },
});

async function registerUser(authClient: AuthClient, user: SignupRequest): Promise<void> {
  const response = await authClient.signUp(user);

  expect(response.status()).toBe(201);
}

async function loginUser(authClient: AuthClient, credentials: LoginRequest): Promise<LoginResponse> {
  const response = await authClient.signIn(credentials);

  expect(response.status()).toBe(200);

  const loginResponse = (await response.json()) as LoginResponse;
  expect(loginResponse.token).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);

  return loginResponse;
}

async function forgetUser(usersClient: UsersClient, username: string, token: string): Promise<void> {
  const response = await usersClient.forgetUser(username, token);

  expect(response.status()).toBe(204);
}

export { expect, test };
