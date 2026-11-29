import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('POST /api/v1/cart/items', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('adds a product and persists its quantity', async ({ authenticatedUser, catalogProduct }) => {
    // given
    const { token } = authenticatedUser;
    const { id: productId, price } = catalogProduct;

    // when
    const response = await cart.addItem(productId, 2, token);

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

  test('rejects a negative quantity', async ({ authenticatedUser, catalogProduct }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await cart.addItem(catalogProduct.id, -1, token);

    // then
    expect(response.status()).toBe(400);
  });
});
