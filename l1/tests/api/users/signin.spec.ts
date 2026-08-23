import { expect, test } from '@playwright/test';
import { AuthClient } from '../../../httpclients/auth-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import { validLoginCredentials } from '../../../support/config';
import type { ApiErrorResponse, LoginResponse, LoginValidationErrorResponse } from '../../../types/auth';

test.describe('POST /api/v1/users/signin', () => {
  let authClient: AuthClient;

  test.beforeEach(async ({ page }) => {
    // given
    await page.goto('/login');
    authClient = new AuthClient(page);
  });

  test.describe('200', () => {
    test('authenticates a valid user and returns session details', async () => {
      // given
      const credentials = validLoginCredentials;

      // when
      const response = await authClient.signIn(credentials);

      // then
      expect(response.status).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = JSON.parse(response.body) as LoginResponse;
      expect(body).toMatchObject({
        username: credentials.username,
        roles: ['ROLE_CLIENT'],
        mfaRequired: false,
      });
      expect(body.email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      expect(body.firstName).toBeTruthy();
      expect(body.lastName).toBeTruthy();
      expect(body.token).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
      expect(body.refreshToken).toMatch(/^[0-9a-f-]{36}$/);
      expect(body.challengeToken).toBeNull();
      expect(body.challengeExpiresAt).toBeNull();
    });
  });

  test.describe('400', () => {
    test('rejects credentials that do not satisfy documented length validation', async () => {
      // given
      const invalidCredentials = {
        username: 'abc',
        password: 'abc',
      };

      // when
      const response = await authClient.signIn(invalidCredentials);

      // then
      expect(response.status).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);
      expect(JSON.parse(response.body) as LoginValidationErrorResponse).toEqual({
        username: 'Minimum username length: 4 characters',
        password: 'Minimum password length: 4 characters',
      });
    });
  });

  test.describe('422', () => {
    test('rejects well-formed credentials that do not authenticate', async () => {
      // given
      const invalidCredentials = {
        username: 'unknown-user',
        password: 'wrong-password',
      };

      // when
      const response = await authClient.signIn(invalidCredentials);

      // then
      expect(response.status).toBe(422);
      expectJsonResponse(response);
      expectNoStoreCaching(response);
      expect(JSON.parse(response.body) as ApiErrorResponse).toEqual({
        message: 'Invalid username/password supplied',
      });
    });
  });
});
