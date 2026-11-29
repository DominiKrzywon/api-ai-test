import { CartClient } from '../../../httpclients/cart-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { CartResponse } from '../../../types/cart';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/cart', () => {
  let cartClient: CartClient;

  test.beforeEach(({ request }) => {
    cartClient = new CartClient(request);
  });

  test.describe('200', () => {
    test('returns current authenticated user empty cart', async ({ authenticatedUser }) => {
      // given
      const username = authenticatedUser.user.username;

      // when
      const response = await cartClient.getCart(authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as CartResponse;
      expect(body).toEqual({
        username,
        items: [],
        totalPrice: 0,
        totalItems: 0,
      });
    });
  });

  test.describe('401', () => {
    test('rejects cart request without JWT', async () => {
      // given
      // no JWT is provided

      // when
      const response = await cartClient.getCartWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
