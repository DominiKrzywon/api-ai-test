import { randomUUID } from 'node:crypto';
import { expect, shippingAddress, test } from '../../../fixtures/checkout';
import { OrdersClient } from '../../../httpclients/orders-client';
import { CartClient } from '../../../httpclients/cart-client';

test.describe('POST /api/v1/orders', () => {
  let orders: OrdersClient;
  let cart: CartClient;

  test.beforeEach(({ request }) => {
    orders = new OrdersClient(request);
    cart = new CartClient(request);
  });

  test('checks out the cart and persists a pending order', async ({ disposableUser, stockedCart }) => {
    // given
    const { token, user } = disposableUser;

    // when
    const response = await orders.createOrder(shippingAddress, token);

    // then
    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created).toMatchObject({
      id: expect.any(Number),
      username: user.username,
      status: 'PENDING',
      items: [expect.objectContaining(stockedCart)],
      shippingAddress,
    });
    const saved = await orders.getOrder(created.id, token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id: created.id, status: 'PENDING' });
    const emptiedCart = await cart.getCart(token);
    expect(emptiedCart.status()).toBe(200);
    expect(await emptiedCart.json()).toMatchObject({ items: [], totalItems: 0 });
  });

  test('returns the same order when checkout is retried with the same key', async ({ disposableUser, stockedCart }) => {
    // given
    const { token } = disposableUser;
    const key = randomUUID();
    const first = await orders.createOrder(shippingAddress, token, key);
    expect(first.status()).toBe(201);
    const created = await first.json();
    expect(created).toMatchObject({ id: expect.any(Number), items: [expect.objectContaining(stockedCart)] });

    // when
    const retry = await orders.createOrder(shippingAddress, token, key);

    // then
    expect(retry.status()).toBe(201);
    expect(retry.headers()['idempotent-replayed']).toBe('true');
    expect(await retry.json()).toMatchObject({ id: created.id });
    const history = await orders.getOrders(token);
    expect(history.status()).toBe(200);
    expect(await history.json()).toMatchObject({ totalElements: 1 });
  });

  test('rejects checkout with an empty cart', async ({ disposableUser }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await orders.createOrder(shippingAddress, token);

    // then
    expect(response.status()).toBe(400);
    const history = await orders.getOrders(token);
    expect(history.status()).toBe(200);
    expect(await history.json()).toMatchObject({ content: [], totalElements: 0 });
  });
});
