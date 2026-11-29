import { mergeTests } from '@playwright/test';
import { expect, test as productTest } from './disposable-product';
import { test as userTest } from './disposable-user';
import { CartClient } from '../httpclients/cart-client';
import { OrdersClient } from '../httpclients/orders-client';
import type { OrderResponse, ShippingAddress } from '../types/orders';

export const shippingAddress: ShippingAddress = {
  street: 'Testowa 12',
  city: 'Krakow',
  state: 'Malopolskie',
  zipCode: '30-001',
  country: 'Poland',
};

interface CheckoutFixtures {
  stockedCart: { productId: number; quantity: number };
  pendingOrder: OrderResponse;
}

const test = mergeTests(productTest, userTest).extend<CheckoutFixtures>({
  // Delete the client and its orders before trying to delete the referenced product.
  disposableUser: async ({ disposableProduct, disposableUser }, use) => {
    expect(disposableProduct.stockQuantity).toBeGreaterThan(0);
    await use(disposableUser);
  },

  stockedCart: async ({ request, disposableProduct, disposableUser }, use) => {
    const cart = new CartClient(request);
    const item = { productId: disposableProduct.id, quantity: 1 };
    const added = await cart.addItem(item.productId, item.quantity, disposableUser.token);
    expect(added.status(), 'Add the disposable product to the cart').toBe(200);
    await use(item);
  },

  pendingOrder: async ({ request, stockedCart, disposableUser }, use) => {
    const orders = new OrdersClient(request);
    const created = await orders.createOrder(shippingAddress, disposableUser.token);
    expect(created.status(), `Create an order for product ${stockedCart.productId}`).toBe(201);
    const order = (await created.json()) as OrderResponse;
    expect(order.id).toEqual(expect.any(Number));
    expect(order.status).toBe('PENDING');
    await use(order);
  },
});

export { expect, test };
