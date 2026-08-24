import { AuthClient } from '../../../httpclients/auth-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type {
  ApiErrorResponse,
  RefreshTokenValidationErrorResponse,
  TokenRefreshResponse,
} from '../../../types/auth';
import { expect, test } from '../../../fixtures/authenticated-user';

const JWT_PATTERN = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;

test.describe('POST /api/v1/users/refresh', () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe('200', () => {
    test('rotates a valid login-issued refresh token', async ({ authenticatedUser }) => {
      // given
      const initialRefreshToken = authenticatedUser.refreshToken;

      // when
      const response = await authClient.refreshTokens(initialRefreshToken);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as TokenRefreshResponse;
      expect(body).toEqual({
        token: expect.stringMatching(JWT_PATTERN),
        refreshToken: expect.any(String),
      });
      expect(body.refreshToken).not.toHaveLength(0);
      expect(body.refreshToken).not.toBe(initialRefreshToken);
    });
  });

  test.describe('400', () => {
    test('rejects a request without a refresh token', async () => {
      // given

      // when
      const response = await authClient.refreshTokensWithoutValue();

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as RefreshTokenValidationErrorResponse;
      expect(body).toEqual({
        refreshToken: 'must not be blank',
      });
    });
  });

  test.describe('401', () => {
    test('rejects an unknown refresh token', async () => {
      // given
      const unknownRefreshToken = 'unknown-refresh-token';

      // when
      const response = await authClient.refreshTokens(unknownRefreshToken);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body).toEqual({
        message: 'Invalid refresh token',
      });
    });

    test('rejects reuse of an already rotated refresh token', async ({ authenticatedUser }) => {
      // given
      const firstRefreshResponse = await authClient.refreshTokens(authenticatedUser.refreshToken);
      expect(firstRefreshResponse.status()).toBe(200);

      // when
      const response = await authClient.refreshTokens(authenticatedUser.refreshToken);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body).toEqual({
        message: 'Invalid refresh token',
      });
    });
  });
});
