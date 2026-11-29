import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('PUT /api/v1/cart/loyalty-points', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('rejects unavailable loyalty points', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;
    const points = 100;

    // when
    const response = await cart.applyLoyaltyPoints(points, token);

    // then
    expect(response.status()).toBe(409);
    const saved = await cart.getCart(token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({
      items: [expect.objectContaining({ productId: cartItem.id, quantity: 1 })],
      totalPrice: cartItem.price,
    });
  });
});
