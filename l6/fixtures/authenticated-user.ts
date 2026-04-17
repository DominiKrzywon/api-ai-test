import { expect, test as base } from '@playwright/test';
import { UserGenerator } from '../generator/user-generator';
import { AuthClient } from '../httpclients/auth-client';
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
    const user = UserGenerator.generateUser();

    const signupResponse = await authClient.signUp(user);
    expect(signupResponse.status()).toBe(201);

    const signinResponse = await authClient.signIn({
      username: user.username,
      password: user.password,
    });
    expect(signinResponse.status()).toBe(200);

    const loginResponse = (await signinResponse.json()) as LoginResponse;
    expect(loginResponse.token).toMatch(/^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/);

    await use({
      user,
      token: loginResponse.token,
    });
  },
});

export { expect, test };
