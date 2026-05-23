import { CartClient } from '../../../httpclients/cart-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { CartResponse } from '../../../types/cart';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('DELETE /api/v1/cart', () => {
  let cartClient: CartClient;

  test.beforeEach(({ request }) => {
    cartClient = new CartClient(request);
  });

  test.describe('204', () => {
    test('clears current authenticated user cart', async ({ authenticatedUser }) => {
      // given
      const username = authenticatedUser.user.username;

      // when
      const response = await cartClient.clearCart(authenticatedUser.token);

      // then
      expect(response.status()).toBe(204);
      expectNoStoreCaching(response);

      const getResponse = await cartClient.getCart(authenticatedUser.token);
      expect(getResponse.status()).toBe(200);

      const body = (await getResponse.json()) as CartResponse;
      expect(body).toEqual({
        username,
        items: [],
        totalPrice: 0,
        totalItems: 0,
      });
    });
  });

  test.describe('401', () => {
    test('rejects cart clear request without JWT', async () => {
      // given
      // no JWT is provided

      // when
      const response = await cartClient.clearCartWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
