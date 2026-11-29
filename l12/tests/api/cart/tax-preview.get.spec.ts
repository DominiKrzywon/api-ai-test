import { expect, test } from '../../../fixtures/course-cart';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('GET /api/v1/cart/tax-preview', () => {
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    cart = new CartClient(request);
  });

  test('returns the VAT-inclusive price split for Poland', async ({ authenticatedUser, cartItem }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await cart.getTaxPreview('PL', token);

    // then
    expect(response.status()).toBe(200);
    const preview = await response.json();
    expect(preview).toMatchObject({ country: 'PL', rate: 23, totalAmount: cartItem.price });
    const expectedTax = cartItem.price * preview.rate / (100 + preview.rate);
    expect(preview.taxAmount).toBeCloseTo(expectedTax, 2);
    expect(preview.netAmount + preview.taxAmount).toBeCloseTo(preview.totalAmount, 2);
  });
});
