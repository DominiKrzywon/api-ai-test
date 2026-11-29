import type { APIResponse } from '@playwright/test';
import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { UserResponse } from '../../../types/users';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/users', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('returns users for an authenticated user', async ({ authenticatedUser }) => {
      // given
      const username = authenticatedUser.user.username;

      // when
      const response = await usersClient.getUsers(authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      await assertUsersResponse(response, username);
    });
  });

  test.describe('401', () => {
    test('rejects users request without JWT', async () => {
      // given
      // no JWT is provided

      // when
      const response = await usersClient.getUsersWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});

async function assertUsersResponse(response: APIResponse, username: string): Promise<void> {
  const body = (await response.json()) as UserResponse[];

  expect(Array.isArray(body)).toBe(true);
  expect(body.length).toBeGreaterThan(0);
  expect(body.some((user) => user.username === username)).toBe(true);

  for (const user of body) {
    expect(user.id).toEqual(expect.any(Number));
    expect(user.username).toEqual(expect.any(String));
    expect(user.email).toEqual(expect.any(String));
    expect(user.roles).toEqual(expect.arrayContaining([expect.any(String)]));
    expect(user.firstName).toEqual(expect.any(String));
    expect(user.lastName).toEqual(expect.any(String));
  }
}
