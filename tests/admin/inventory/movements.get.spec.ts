import { randomUUID } from "node:crypto";
import { shippingAddress } from "../../../fixtures/checkout";
import { expect, test } from "../../../fixtures/inventory";
import { CartClient } from "../../../httpclients/cart-client";
import { InventoryClient } from "../../../httpclients/inventory-client";
import { OrdersClient } from "../../../httpclients/orders-client";

test.describe("GET /api/v1/admin/inventory/{productId}/movements", () => {
  let inventory: InventoryClient;
  let cart: CartClient;
  let orders: OrdersClient;

  test.beforeEach(({ request }) => {
    inventory = new InventoryClient(request);
    cart = new CartClient(request);
    orders = new OrdersClient(request);
  });

  async function availableStock(id: number, token: string): Promise<number> {
    const response = await inventory.get(id, token);
    expect(response.status()).toBe(200);
    const { availableQuantity } = await response.json();
    return availableQuantity;
  }

  for (const cancelledBy of ["customer", "administrator"] as const) {
    test(`deducts at checkout and restores stock once when cancelled by the ${cancelledBy}`, async ({
      disposableProduct,
      disposableUser,
      adminToken,
    }) => {
      // given
      const { id, stockQuantity } = disposableProduct;
      const { token } = disposableUser;
      const quantity = 2;
      expect((await cart.addItem(id, quantity, token)).status()).toBe(200);
      expect(await availableStock(id, adminToken)).toBe(stockQuantity);

      // when
      const checkout = await orders.createOrder(shippingAddress, token);
      expect(checkout.status()).toBe(201);
      const { id: orderId } = await checkout.json();
      expect(orderId).toEqual(expect.any(Number));
      expect(await availableStock(id, adminToken)).toBe(stockQuantity - quantity);
      const cancel =
        cancelledBy === "customer"
          ? () => orders.cancelOrder(orderId, token)
          : () => orders.updateStatus(orderId, "CANCELLED", adminToken);
      const cancelled = await cancel();

      // then
      expect(cancelled.status()).toBe(200);
      expect(await cancelled.json()).toMatchObject({
        id: orderId,
        status: "CANCELLED",
      });
      await expect.poll(() => availableStock(id, adminToken), { timeout: 10_000 })
        .toBe(stockQuantity);

      const repeated = await cancel();
      expect(repeated.status()).toBe(400);
      expect(await availableStock(id, adminToken)).toBe(stockQuantity);
      const movements = await inventory.movements(id, adminToken);
      expect(movements.status()).toBe(200);
      expect(await movements.json()).toMatchObject({
        totalElements: 3,
        content: [
          expect.objectContaining({
            orderId,
            type: "ORDER_RESTORED",
            delta: quantity,
            quantityAfter: stockQuantity,
          }),
          expect.objectContaining({
            orderId,
            type: "ORDER_DEDUCTED",
            delta: -quantity,
            quantityAfter: stockQuantity - quantity,
          }),
          expect.objectContaining({ type: "INITIAL_STOCK" }),
        ],
      });
    });
  }

  test("preserves the cart and stock of both products when one line is unavailable", async ({
    disposableProduct,
    otherProduct,
    disposableUser,
    adminToken,
  }) => {
    // given
    const { token } = disposableUser;
    const products = [disposableProduct, otherProduct].sort(
      (first, second) => first.id - second.id,
    );
    const [available, unavailable] = products;
    for (const product of products) {
      expect((await cart.addItem(product.id, 1, token)).status()).toBe(200);
    }
    const correction = {
      delta: -unavailable.stockQuantity,
      reason: "Stock correction",
      requestId: randomUUID(),
    };
    expect(
      (await inventory.adjust(unavailable.id, correction, adminToken)).status(),
    ).toBe(201);

    // when
    const checkout = await orders.createOrder(shippingAddress, token);

    // then
    expect(checkout.status()).toBe(409);
    const savedCart = await cart.getCart(token);
    expect(savedCart.status()).toBe(200);
    expect(await savedCart.json()).toMatchObject({
      totalItems: 2,
      items: expect.arrayContaining(
        products.map(({ id }) =>
          expect.objectContaining({ productId: id, quantity: 1 }),
        ),
      ),
    });
    const history = await orders.getOrders(token);
    expect(history.status()).toBe(200);
    expect(await history.json()).toMatchObject({
      totalElements: 0,
      content: [],
    });
    expect(await availableStock(available.id, adminToken)).toBe(available.stockQuantity);
    expect(await availableStock(unavailable.id, adminToken)).toBe(0);
  });

  test("sells the final unit to only one of two buyers checking out concurrently", async ({
    disposableProduct,
    disposableUser,
    otherDisposableUser,
    adminToken,
  }) => {
    // given
    const { id, stockQuantity } = disposableProduct;
    const buyers = [disposableUser, otherDisposableUser];
    const correction = {
      delta: 1 - stockQuantity,
      reason: "Stock correction",
      requestId: randomUUID(),
    };
    expect((await inventory.adjust(id, correction, adminToken)).status()).toBe(
      201,
    );
    for (const { token } of buyers) {
      expect((await cart.addItem(id, 1, token)).status()).toBe(200);
    }

    // when
    const checkouts = await Promise.all(
      buyers.map(({ token }) => orders.createOrder(shippingAddress, token)),
    );

    // then
    expect(
      checkouts.map((response) => response.status()).sort((a, b) => a - b),
    ).toEqual([201, 409]);
    expect(await availableStock(id, adminToken)).toBe(0);
    const movements = await inventory.movements(id, adminToken);
    expect(movements.status()).toBe(200);
    expect(await movements.json()).toMatchObject({
      totalElements: 3,
      content: [
        expect.objectContaining({
          type: "ORDER_DEDUCTED",
          delta: -1,
          quantityAfter: 0,
        }),
        expect.objectContaining({ type: "ADMIN_ADJUSTMENT" }),
        expect.objectContaining({ type: "INITIAL_STOCK" }),
      ],
    });
  });
});
