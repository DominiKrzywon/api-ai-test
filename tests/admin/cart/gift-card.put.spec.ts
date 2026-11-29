import { expect, test } from '../../../fixtures/cart-benefits';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('PUT /api/v1/cart/gift-card', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('applies the benefit and updates totals', async ({ disposableUser, disposableProduct, stockedCart, giftCardCode }) => {
    // given
    const { token } = disposableUser;
    const price = disposableProduct.price;
    expect(stockedCart.quantity).toBe(1);

    // when
    const response = await cart.applyGiftCard(giftCardCode, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ giftCardCode, giftCardAmount: 5, amountDue: expect.closeTo(price - 5, 2) });
  });
});
