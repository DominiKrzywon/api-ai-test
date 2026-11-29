import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';

test.describe('PUT /api/v1/orders/{id}/status', () => {
  let orders: OrdersClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
  });

  test('persists a status change made by an administrator', async ({ adminToken, disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;

    // when
    const response = await orders.updateStatus(id, 'PAID', adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id, status: 'PAID' });
    const saved = await orders.getOrder(id, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id, status: 'PAID' });
  });

  test('rejects returning a cancelled order to pending', async ({ adminToken, disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;
    const cancelled = await orders.cancelOrder(id, disposableUser.token);
    expect(cancelled.status()).toBe(200);

    // when
    const response = await orders.updateStatus(id, 'PENDING', adminToken);

    // then
    expect(response.status()).toBe(400);
    const saved = await orders.getOrder(id, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ status: 'CANCELLED' });
  });

  test('rejects a status update made by the order owner', async ({ disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;
    const { token } = disposableUser;

    // when
    const response = await orders.updateStatus(id, 'PAID', token);

    // then
    expect(response.status()).toBe(403);
    const saved = await orders.getOrder(id, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id, status: 'PENDING' });
  });
});
