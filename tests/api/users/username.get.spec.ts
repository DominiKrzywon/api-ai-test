import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { UserResponse } from '../../../types/users';
import { expect, test } from '../../../fixtures/authenticated-user';

const MISSING_USERNAME = 'missing-user-for-api-tests';

test.describe('GET /api/v1/users/{username}', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('returns a user by username for an authenticated user', async ({ authenticatedUser }) => {
      // given
      const username = authenticatedUser.user.username;

      // when
      const response = await usersClient.getUser(username, authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as UserResponse;
      expect(body).toMatchObject({
        username,
        email: authenticatedUser.user.email,
        firstName: authenticatedUser.user.firstName,
        lastName: authenticatedUser.user.lastName,
        roles: ['ROLE_CLIENT'],
      });
      expect(body.id).toEqual(expect.any(Number));
    });
  });

  test.describe('401', () => {
    test('rejects user lookup request without JWT', async () => {
      // given
      const username = MISSING_USERNAME;

      // when
      const response = await usersClient.getUserWithoutAuth(username);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });

  test.describe('404', () => {
    test('returns not found for a missing username', async ({ authenticatedUser }) => {
      // given
      const username = MISSING_USERNAME;

      // when
      const response = await usersClient.getUser(username, authenticatedUser.token);

      // then
      expect(response.status()).toBe(404);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe("The user doesn't exist");
    });
  });
});
