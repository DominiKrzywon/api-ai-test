import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('DELETE /api/v1/cart/loyalty-points', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('keeps cart items when removing unapplied loyalty points', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await cart.removeLoyaltyPoints(token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      items: [expect.objectContaining({ productId: cartItem.id, quantity: 1 })],
      totalItems: 1,
      totalPrice: cartItem.price,
    });
  });
});
