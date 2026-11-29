import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';

test.describe('GET /api/v1/orders', () => {
  let orders: OrdersClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
  });

  test('lists the order belonging to the client', async ({ disposableUser, pendingOrder }) => {
    // given
    const { token, user } = disposableUser;

    // when
    const response = await orders.getOrders(token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      content: [expect.objectContaining({ id: pendingOrder.id, username: user.username, status: 'PENDING' })],
    });
  });
});
