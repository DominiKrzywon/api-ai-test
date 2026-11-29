import { expect, test } from '../../../fixtures/authenticated-admin';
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
});
