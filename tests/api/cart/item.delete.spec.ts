import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('DELETE /api/v1/cart/items/{productId}', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('removes an existing cart item', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await cart.removeItem(cartItem.id, token);

    // then
    expect(response.status()).toBe(200);
    const saved = await cart.getCart(token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ items: [], totalItems: 0, totalPrice: 0 });
  });

  test('returns 404 when the product is absent from the cart', async ({ authenticatedUser, catalogProduct }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await cart.removeItem(catalogProduct.id, token);

    // then
    expect(response.status()).toBe(404);
  });
});
