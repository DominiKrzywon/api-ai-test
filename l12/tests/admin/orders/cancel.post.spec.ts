import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';

test.describe('POST /api/v1/orders/{id}/cancel', () => {
  let orders: OrdersClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
  });

  test('cancels a pending order and keeps it in the order history', async ({ disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;
    const { token } = disposableUser;

    // when
    const response = await orders.cancelOrder(id, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id, status: 'CANCELLED' });
    const saved = await orders.getOrder(id, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id, status: 'CANCELLED' });
  });

  test('allows an administrator to cancel a client order', async ({ adminToken, disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;

    // when
    const response = await orders.cancelOrder(id, adminToken);

    // then
    expect(response.status()).toBe(200);
    const saved = await orders.getOrder(id, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id, status: 'CANCELLED' });
  });

  test('rejects cancellation after the order has shipped', async ({ adminToken, disposableUser, pendingOrder }) => {
    // given
    const { id } = pendingOrder;
    const { token } = disposableUser;
    expect((await orders.updateStatus(id, 'PAID', adminToken)).status()).toBe(200);
    expect((await orders.updateStatus(id, 'SHIPPED', adminToken)).status()).toBe(200);

    // when
    const response = await orders.cancelOrder(id, token);

    // then
    expect(response.status()).toBe(400);
    const saved = await orders.getOrder(id, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ status: 'SHIPPED' });
  });
});
