import { expect, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';
import { ProductsClient } from '../../../httpclients/products-client';

test.describe('POST /api/v1/admin/orders/{id}/expire-reservation', () => {
  let orders: OrdersClient;
  let products: ProductsClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
    products = new ProductsClient(request);
  });

  test('cancels a pending order and restores the reserved stock', async ({
    adminToken, disposableProduct, disposableUser, pendingOrder, stockedCart,
  }) => {
    // given
    const reserved = await products.getProduct(disposableProduct.id, adminToken);
    expect(reserved.status()).toBe(200);
    expect(await reserved.json()).toMatchObject({
      stockQuantity: disposableProduct.stockQuantity - stockedCart.quantity,
    });

    // when
    const response = await orders.expireReservation(pendingOrder.id, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id: pendingOrder.id, status: 'CANCELLED' });
    const saved = await orders.getOrder(pendingOrder.id, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ status: 'CANCELLED' });
    await expect.poll(async () => {
      const released = await products.getProduct(disposableProduct.id, adminToken);
      expect(released.status()).toBe(200);
      const product = await released.json();
      return product.stockQuantity;
    }, { timeout: 10_000 }).toBe(disposableProduct.stockQuantity);
  });

  test('rejects expiry requested by the order owner', async ({ disposableUser, pendingOrder }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await orders.expireReservation(pendingOrder.id, token);

    // then
    expect(response.status()).toBe(403);
    const saved = await orders.getOrder(pendingOrder.id, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ status: 'PENDING' });
  });
});
