import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';

const MISSING_ORDER_ID = Number.MAX_SAFE_INTEGER;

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

  test('returns a client order to an administrator', async ({ adminToken, disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;

    // when
    const response = await orders.getOrder(id, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id, username: disposableUser.user.username });
  });

  test('returns 401 for a missing order requested without authentication', async ({ request }) => {
    // when
    const response = await request.get(`/api/v1/orders/${MISSING_ORDER_ID}`);

    // then
    expect(response.status()).toBe(401);
    expect(await response.json()).toMatchObject({ message: 'Unauthorized' });
  });

  test('returns 404 for a missing order requested by an authenticated client', async ({ disposableUser }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await orders.getOrder(MISSING_ORDER_ID, token);

    // then
    expect(response.status()).toBe(404);
    expect(await response.json()).toMatchObject({ message: 'Order not found' });
  });
});
