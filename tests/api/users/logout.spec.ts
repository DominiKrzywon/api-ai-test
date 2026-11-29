import { AuthClient } from '../../../httpclients/auth-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import { expect, test } from '../../../fixtures/authenticated-user';

const INVALID_REFRESH_TOKEN_MESSAGE = 'Invalid refresh token';

test.describe('POST /api/v1/users/logout', () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe('200', () => {
    test('logs out an authenticated user and invalidates existing refresh tokens', async ({ authenticatedUser }) => {
      // given
      const currentToken = authenticatedUser.token;
      const currentRefreshToken = authenticatedUser.refreshToken;

      // when
      const response = await authClient.logout(currentToken);

      // then
      expect(response.status()).toBe(200);
      expectNoStoreCaching(response);
      await expect(response.text()).resolves.toBe('');

      const refreshResponse = await authClient.refresh({
        refreshToken: currentRefreshToken,
      });
      expect(refreshResponse.status()).toBe(401);
      expectJsonResponse(refreshResponse);
      expectNoStoreCaching(refreshResponse);

      const body = (await refreshResponse.json()) as ApiErrorResponse;
      expect(body.message).toBe(INVALID_REFRESH_TOKEN_MESSAGE);
    });
  });

  test.describe('401', () => {
    test('rejects logout without JWT', async () => {
      // when
      const response = await authClient.logoutWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });

    test('rejects logout with invalid JWT', async () => {
      // when
      const response = await authClient.logoutWithInvalidToken();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Invalid or expired token');
    });
  });
});
