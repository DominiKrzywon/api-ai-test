import { expect, test } from '@playwright/test';
import { UserGenerator } from '../../../generator/user-generator';
import { AuthClient } from '../../../httpclients/auth-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import { validLoginCredentials, validUserEmail } from '../../../support/config';
import type {
  ApiErrorResponse,
  SignupRequest,
  SignupValidationErrorResponse,
} from '../../../types/auth';

test.describe('POST /api/v1/users/signup', () => {
  let authClient: AuthClient;

  test.beforeEach(({ request }) => {
    authClient = new AuthClient(request);
  });

  test.describe('201', () => {
    test('registers a random international user who can sign in as a client', async () => {
      // given
      const user = UserGenerator.generateUser();

      // when
      const signupResponse = await authClient.signUp(user);

      // then
      expect(signupResponse.status()).toBe(201);
      expectNoStoreCaching(signupResponse);
      await expect(signupResponse.text()).resolves.toBe('');

      // optionally check that we can login with the generated user
      const signinResponse = await authClient.signIn({
        username: user.username,
        password: user.password,
      });
      expect(signinResponse.status()).toBe(200);
    });
  });

  test.describe('400', () => {
    test('rejects a random user when the username is already registered', async () => {
      // given
      const duplicateUsernameUser = UserGenerator.generateUser({
        country: 'germany',
        username: validLoginCredentials.username,
      });

      // when
      const duplicateResponse = await authClient.signUp(duplicateUsernameUser);

      // then
      expect(duplicateResponse.status()).toBe(400);
      expectJsonResponse(duplicateResponse);
      expectNoStoreCaching(duplicateResponse);

      const body = (await duplicateResponse.json()) as ApiErrorResponse;
      expect(body).toEqual({
        message: 'Username is already in use',
      });
    });

    test('rejects a random user when the email is already registered', async () => {
      // given
      const duplicateEmailUser = UserGenerator.generateUser({
        country: 'spain',
        email: validUserEmail,
      });

      // when
      const duplicateResponse = await authClient.signUp(duplicateEmailUser);

      // then
      expect(duplicateResponse.status()).toBe(400);
      expectJsonResponse(duplicateResponse);
      expectNoStoreCaching(duplicateResponse);

      const body = (await duplicateResponse.json()) as ApiErrorResponse;
      expect(body).toEqual({
        message: 'Email is already in use',
      });
    });

    test('rejects values that do not satisfy the documented signup schema', async () => {
      // given
      const invalidUser: SignupRequest = {
        username: 'abc',
        email: 'invalid-email',
        password: 'short',
        firstName: 'abc',
        lastName: 'abc',
      };

      // when
      const response = await authClient.signUp(invalidUser);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as SignupValidationErrorResponse;
      expect(body).toEqual({
        username: 'Minimum username length: 4 characters',
        email: 'Email should be valid',
        password: 'Minimum password length: 8 characters',
        firstName: 'Minimum firstName length: 4 characters',
        lastName: 'Minimum lastName length: 4 characters',
      });
    });
  });
});
