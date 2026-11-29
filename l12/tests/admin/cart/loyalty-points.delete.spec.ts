import { expect, test } from '../../../fixtures/cart-benefits';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('DELETE /api/v1/cart/loyalty-points', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('removes an applied benefit and preserves the item', async ({ disposableUser, earnedPointsCart }) => {
    // given
    const { token } = disposableUser;
    const price = earnedPointsCart;
    const applied = await cart.applyLoyaltyPoints(100, token);
    expect(applied.status()).toBe(200);

    // when
    const response = await cart.removeLoyaltyPoints(token);

    // then
    expect(response.status()).toBe(200);
    const updated = await response.json();
    expect(updated).toMatchObject({ totalPrice: price });
    expect(updated.totalItems).toBe(1);
    expect(updated.pointsRedeemed ?? 0).toBe(0);
  });
});
