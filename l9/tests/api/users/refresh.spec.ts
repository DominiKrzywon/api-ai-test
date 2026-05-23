import { AuthClient } from '../../../httpclients/auth-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type {
  ApiErrorResponse,
  RefreshTokenValidationErrorResponse,
  TokenRefreshResponse,
} from '../../../types/auth';
import { expect, test } from '../../../fixtures/authenticated-user';

const JWT_PATTERN = /^[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/;
const REFRESH_TOKEN_PATTERN = /^[0-9a-f-]{36}$/;
const INVALID_REFRESH_TOKEN_MESSAGE = 'Invalid refresh token';

test.describe('POST /api/v1/users/refresh', () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe('200', () => {
    test('rotates a valid refresh token and returns a fresh JWT session', async ({ authenticatedUser }) => {
      // given
      const currentRefreshToken = authenticatedUser.refreshToken;

      // when
      const response = await authClient.refresh({
        refreshToken: currentRefreshToken,
      });

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as TokenRefreshResponse;
      expect(body.token).toMatch(JWT_PATTERN);
      expect(body.refreshToken).toMatch(REFRESH_TOKEN_PATTERN);
      expect(body.refreshToken).not.toBe(currentRefreshToken);
    });
  });

  test.describe('400', () => {
    test('rejects a blank refresh token', async () => {
      // when
      const response = await authClient.refresh({
        refreshToken: '',
      });

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as RefreshTokenValidationErrorResponse;
      expect(body.refreshToken).toBe('must not be blank');
    });
  });

  test.describe('401', () => {
    test('rejects an unknown refresh token', async () => {
      // when
      const response = await authClient.refresh({
        refreshToken: 'does-not-exist',
      });

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe(INVALID_REFRESH_TOKEN_MESSAGE);
    });

    test('rejects reuse of a rotated refresh token', async ({ authenticatedUser }) => {
      // given
      const currentRefreshToken = authenticatedUser.refreshToken;
      const rotationResponse = await authClient.refresh({
        refreshToken: currentRefreshToken,
      });
      expect(rotationResponse.status()).toBe(200);
      const rotated = (await rotationResponse.json()) as TokenRefreshResponse;
      expect(rotated.refreshToken).not.toBe(currentRefreshToken);

      // when
      const response = await authClient.refresh({
        refreshToken: currentRefreshToken,
      });

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe(INVALID_REFRESH_TOKEN_MESSAGE);
    });
  });
});
