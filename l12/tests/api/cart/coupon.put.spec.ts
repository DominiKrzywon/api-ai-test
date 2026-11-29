import { randomUUID } from 'node:crypto';
import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('PUT /api/v1/cart/coupon', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('rejects unavailable coupon', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;
    const code = 'QA-MISSING-' + randomUUID();

    // when
    const response = await cart.applyCoupon(code, token);

    // then
    expect(response.status()).toBe(404);
    const saved = await cart.getCart(token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({
      items: [expect.objectContaining({ productId: cartItem.id, quantity: 1 })],
      totalPrice: cartItem.price,
    });
  });
});
