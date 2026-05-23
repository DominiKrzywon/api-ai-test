import type { APIResponse } from '@playwright/test';
import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { UserResponse } from '../../../types/users';
import { type AuthenticatedUser, expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/users/me', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('returns current generated user when called with signup login JWT', async ({ authenticatedUser }) => {
      // when
      const response = await usersClient.getMe(authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      await assertGetMeResponse(response, authenticatedUser);
    });
  });

  test.describe('401', () => {
    test('rejects current user request without JWT', async () => {
      // when
      const response = await usersClient.getMeWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });

    test('rejects current user request with invalid JWT', async () => {
      // when
      const response = await usersClient.getMeWithInvalidToken();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Invalid or expired token');
    });
  });
});

async function assertGetMeResponse(response: APIResponse, authenticatedUser: AuthenticatedUser): Promise<void> {
  const body = (await response.json()) as UserResponse;
  expect(body).toMatchObject({
    username: authenticatedUser.user.username,
    email: authenticatedUser.user.email,
    firstName: authenticatedUser.user.firstName,
    lastName: authenticatedUser.user.lastName,
    roles: ['ROLE_CLIENT'],
  });
  expect(body.id).toEqual(expect.any(Number));
}
