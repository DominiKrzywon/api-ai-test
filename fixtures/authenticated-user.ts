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

const JWT_PATTERN = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;
const REFRESH_TOKEN_PATTERN = /^[0-9a-f-]{36}$/;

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

    await forgetUser(authClient, usersClient, user, loginResponse.token);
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
  expect(loginResponse.token).toMatch(JWT_PATTERN);
  expect(loginResponse.refreshToken).toMatch(REFRESH_TOKEN_PATTERN);

  return loginResponse;
}

async function forgetUser(
  authClient: AuthClient,
  usersClient: UsersClient,
  user: SignupRequest,
  token: string,
): Promise<void> {
  const response = await usersClient.forgetUser(user.username, token);

  if (response.status() === 204) {
    return;
  }

  expect(response.status()).toBe(401);

  const freshLogin = await loginUser(authClient, {
    username: user.username,
    password: user.password,
  });

  const retryResponse = await usersClient.forgetUser(user.username, freshLogin.token);
  expect(retryResponse.status()).toBe(204);
}

export { expect, test };
