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

  test('filters out a pending order when requesting cancelled orders', async ({ disposableUser, pendingOrder }) => {
    // given
    const { token } = disposableUser;
    expect(pendingOrder.status).toBe('PENDING');

    // when
    const response = await orders.getOrders(token, { status: 'CANCELLED', page: 0, size: 1 });

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ content: [], pageNumber: 0, pageSize: 1, totalElements: 0 });
  });

  test('returns an empty history to another client when only the first client has ordered', async ({
    otherDisposableUser, pendingOrder,
  }) => {
    // given
    const { token } = otherDisposableUser;
    expect(pendingOrder.status).toBe('PENDING');

    // when
    const response = await orders.getOrders(token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ content: [], totalElements: 0 });
  });
});
