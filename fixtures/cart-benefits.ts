import { randomUUID } from 'node:crypto';
import { expect, shippingAddress, test as checkoutTest } from './checkout';
import { OrdersClient } from '../httpclients/orders-client';
import { ProductsClient } from '../httpclients/products-client';
import { CartClient } from '../httpclients/cart-client';

const test = checkoutTest.extend<{ couponCode: string; giftCardCode: string; earnedPointsCart: number }>({
  couponCode: async ({ request, adminToken }, use) => {
    const headers = { Authorization: `Bearer ${adminToken}` };
    const code = `QA-${randomUUID().replaceAll('-', '').slice(0, 24)}`.toUpperCase();
    const created = await request.post('/api/v1/admin/coupons', {
      headers,
      data: { code, type: 'FIXED_AMOUNT', value: 2, active: true },
    });
    expect(created.status(), 'Create a disposable coupon').toBe(201);
    const { id } = await created.json();
    try {
      await use(code);
    } finally {
      const deleted = await request.delete(`/api/v1/admin/coupons/${id}`, { headers });
      expect(deleted.status(), 'Delete the disposable coupon').toBe(204);
    }
  },

  giftCardCode: async ({ request, adminToken }, use) => {
    const headers = { Authorization: `Bearer ${adminToken}` };
    const issued = await request.post('/api/v1/admin/gift-cards', { headers, data: { amount: 5 } });
    expect(issued.status(), 'Issue a disposable gift card').toBe(201);
    const { code } = await issued.json();
    try {
      await use(code);
    } finally {
      const disabled = await request.post(`/api/v1/admin/gift-cards/${code}/disable`, { headers });
      expect(disabled.status(), 'Disable the disposable gift card').toBe(200);
    }
  },

  earnedPointsCart: async ({ request, adminToken, disposableUser, disposableProduct }, use) => {
    const products = new ProductsClient(request);
    const orders = new OrdersClient(request);
    const cart = new CartClient(request);
    const { token } = disposableUser;
    const price = 125;
    const updated = await products.updateProduct(disposableProduct.id, { price }, adminToken);
    expect(updated.status(), 'Set a price that earns at least 100 points').toBe(200);
    const initialCart = await cart.addItem(disposableProduct.id, 1, token);
    expect(initialCart.status()).toBe(200);
    const order = await orders.createOrder(shippingAddress, token);
    expect(order.status()).toBe(201);
    const checkout = await order.json();
    expect(checkout.totalAmount).toBe(price);
    const { id } = checkout;
    const paid = await orders.updateStatus(id, 'PAID', adminToken);
    expect(paid.status(), 'Earn points by paying for an order').toBe(200);
    await expect.poll(async () => {
      const response = await request.get('/api/v1/loyalty', {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(response.status()).toBe(200);
      const { balance } = await response.json();
      return balance;
    }, { timeout: 10_000 }).toBeGreaterThanOrEqual(100);
    const added = await cart.addItem(disposableProduct.id, 1, token);
    expect(added.status(), 'Add a product to the next cart').toBe(200);
    await use(price);
  },
});

export { expect, test };
