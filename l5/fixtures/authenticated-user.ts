import { expect, test as base } from '@playwright/test';
import { UserGenerator } from '../generator/user-generator';
import { AuthClient } from '../httpclients/auth-client';
import { UsersClient } from '../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../support/assertions/http';
import type { LoginResponse, SignupRequest } from '../types/auth';

export interface AuthenticatedUser {
  user: SignupRequest;
  token: string;
}

interface AuthenticatedUserFixtures {
  authenticatedUser: AuthenticatedUser;
}

const test = base.extend<AuthenticatedUserFixtures>({
  authenticatedUser: async ({ request }, use) => {
    const authClient = new AuthClient(request);
    const usersClient = new UsersClient(request);
    const user = UserGenerator.generateUser();

    // registration
    await registerUser(authClient, user);

    // login
    const token = await loginUser(authClient, user);

    await use({ user, token });

    // deletion
    await deleteUser(usersClient, user, token);
  },
});

async function registerUser(authClient: AuthClient, user: SignupRequest): Promise<void> {
  const signupResponse = await authClient.signUp(user);
  expect(signupResponse.status()).toBe(201);
  expectNoStoreCaching(signupResponse);
  await expect(signupResponse.text()).resolves.toBe('');
}

async function loginUser(authClient: AuthClient, user: SignupRequest): Promise<string> {
  const signinResponse = await authClient.signIn({
    username: user.username,
    password: user.password,
  });
  expect(signinResponse.status()).toBe(200);
  expectJsonResponse(signinResponse);
  expectNoStoreCaching(signinResponse);

  const login = (await signinResponse.json()) as LoginResponse;
  expect(login).toMatchObject({
    username: user.username,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    roles: ['ROLE_CLIENT'],
  });
  expect(login.token).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);

  return login.token;
}

async function deleteUser(usersClient: UsersClient, user: SignupRequest, token: string): Promise<void> {
  const cleanupResponse = await usersClient.forgetUser(user.username, token);

  expect(cleanupResponse.status()).toBe(204);
  expectNoStoreCaching(cleanupResponse);
  await expect(cleanupResponse.text()).resolves.toBe('');
}

export { expect, test };
