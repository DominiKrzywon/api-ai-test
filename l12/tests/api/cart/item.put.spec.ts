import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('PUT /api/v1/cart/items/{productId}', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('updates the quantity and recalculates the cart', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;
    const { id: productId, price } = cartItem;

    // when
    const response = await cart.updateItem(productId, 2, token);

    // then
    expect(response.status()).toBe(200);
    const saved = await cart.getCart(token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({
      items: [expect.objectContaining({ productId, quantity: 2 })],
      totalItems: 2,
      totalPrice: expect.closeTo(price * 2, 2),
    });
  });

  test('removes an item when the quantity is set to zero', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await cart.updateItem(cartItem.id, 0, token);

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
    const response = await cart.updateItem(catalogProduct.id, 2, token);

    // then
    expect(response.status()).toBe(404);
  });
});
