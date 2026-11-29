import { expect, shippingAddress, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('POST /api/v1/orders', () => {
  let orders: OrdersClient;
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
    cart = new CartClient(request);
  });

  test('checks out the cart and persists a pending order', async ({ disposableUser, stockedCart }) => {
    // given
    const { token, user } = disposableUser;

    // when
    const response = await orders.createOrder(shippingAddress, token);

    // then
    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created).toMatchObject({
      id: expect.any(Number),
      username: user.username,
      status: 'PENDING',
      items: [expect.objectContaining(stockedCart)],
      shippingAddress,
    });
    const saved = await orders.getOrder(created.id, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id: created.id, status: 'PENDING' });
    const emptiedCart = await cart.getCart(token);
    expect(emptiedCart.status()).toBe(200);
    expect(await emptiedCart.json()).toMatchObject({ items: [], totalItems: 0 });
  });
});
