import { randomBytes } from 'node:crypto';
import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('PUT /api/v1/cart/gift-card', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('rejects unavailable gift card', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;
    const allowedLetters = 'KQMXDHPA';
    const suffix = Array.from(randomBytes(12), (byte) => allowedLetters[byte % allowedLetters.length]).join('');
    const code = `GC-${suffix.slice(0, 4)}-${suffix.slice(4, 8)}-${suffix.slice(8)}`;

    // when
    const response = await cart.applyGiftCard(code, token);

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
