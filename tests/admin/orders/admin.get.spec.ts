import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';

test.describe('GET /api/v1/orders/admin', () => {
  let ordersClient: OrdersClient;

  test.beforeEach(({ request }) => {
    ordersClient = new OrdersClient(request);
  });

  test('returns a page of orders for an administrator', async ({ adminToken }) => {
    // given an authenticated administrator

    // when
    const response = await ordersClient.getAdminOrders(adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      content: expect.any(Array),
      pageNumber: expect.any(Number),
      pageSize: expect.any(Number),
      totalElements: expect.any(Number),
      totalPages: expect.any(Number),
    });
  });

  test('filters and paginates the admin list by order status', async ({ adminToken, pendingOrder }) => {
    // given
    expect(pendingOrder.status).toBe('PENDING');

    // when
    const response = await ordersClient.getAdminOrders(adminToken, { status: 'PENDING', page: 0, size: 1 });

    // then
    expect(response.status()).toBe(200);
    const page = await response.json();
    expect(page).toMatchObject({
      pageNumber: 0,
      pageSize: 1,
      content: [expect.objectContaining({ status: 'PENDING' })],
    });
    expect(page.totalElements).toBeGreaterThanOrEqual(1);
  });

  test('rejects the admin listing for a client', async ({ disposableUser }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await ordersClient.getAdminOrders(token);

    // then
    expect(response.status()).toBe(403);
  });
});
