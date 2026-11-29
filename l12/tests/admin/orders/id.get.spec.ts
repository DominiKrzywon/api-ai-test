import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';

test.describe('GET /api/v1/orders/{id}', () => {
  let orders: OrdersClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
  });

  test('returns the order details to its owner', async ({ disposableUser, pendingOrder, stockedCart }) => {
    // given
    const { token, user } = disposableUser;

    // when
    const response = await orders.getOrder(pendingOrder.id, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      id: pendingOrder.id,
      username: user.username,
      status: 'PENDING',
      items: [expect.objectContaining(stockedCart)],
    });
  });
});
