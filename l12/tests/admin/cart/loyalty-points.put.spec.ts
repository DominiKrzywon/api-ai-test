import { expect, test } from '../../../fixtures/cart-benefits';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('PUT /api/v1/cart/loyalty-points', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('applies the benefit and updates totals', async ({ disposableUser, earnedPointsCart }) => {
    // given
    const { token } = disposableUser;
    const price = earnedPointsCart;

    // when
    const response = await cart.applyLoyaltyPoints(100, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ pointsRedeemed: 100, pointsAmount: 1, amountDue: price - 1 });
  });
});
