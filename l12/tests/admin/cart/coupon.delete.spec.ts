import { expect, test } from '../../../fixtures/cart-benefits';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('DELETE /api/v1/cart/coupon', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('removes an applied benefit and preserves the item', async ({ disposableUser, disposableProduct, stockedCart, couponCode }) => {
    // given
    const { token } = disposableUser;
    const price = disposableProduct.price;
    expect(stockedCart.quantity).toBe(1);
    const applied = await cart.applyCoupon(couponCode, token);
    expect(applied.status()).toBe(200);

    // when
    const response = await cart.removeCoupon(token);

    // then
    expect(response.status()).toBe(200);
    const updated = await response.json();
    expect(updated.couponCode ?? null).toBeNull();
    expect(updated.totalPrice).toBe(price);
    expect(updated.totalItems).toBe(1);
  });
});
