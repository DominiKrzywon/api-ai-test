import { randomUUID } from 'node:crypto';
import { expect, test } from '../../../fixtures/inventory';
import { InventoryClient } from '../../../httpclients/inventory-client';

test.describe('POST /api/v1/admin/inventory/{productId}/adjustments', () => {
  let inventory: InventoryClient;

  test.beforeEach(({ request }) => {
    inventory = new InventoryClient(request);
  });

  test('records an adjustment only once when the same request is replayed', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, stockQuantity } = disposableProduct;
    const adjustment = { delta: 2, reason: 'Supplier delivery', requestId: randomUUID() };

    // when
    const first = await inventory.adjust(id, adjustment, adminToken);
    const retry = await inventory.adjust(id, adjustment, adminToken);

    // then
    expect(first.status()).toBe(201);
    expect(retry.status()).toBe(201);
    const movement = await first.json();
    expect(movement).toMatchObject({
      id: expect.any(Number), productId: id, type: 'ADMIN_ADJUSTMENT',
      quantityAfter: stockQuantity + adjustment.delta, ...adjustment,
    });
    expect(await retry.json()).toEqual(movement);
    const stock = await inventory.get(id, adminToken);
    expect(stock.status()).toBe(200);
    expect(await stock.json()).toMatchObject({ availableQuantity: stockQuantity + adjustment.delta });
    const history = await inventory.movements(id, adminToken);
    expect(history.status()).toBe(200);
    expect(await history.json()).toMatchObject({ totalElements: 2, content: [movement, expect.objectContaining({ type: 'INITIAL_STOCK' })] });
  });

  test('rejects a conflicting request ID and a correction below zero without changing stock or history', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, stockQuantity } = disposableProduct;
    const adjustment = { delta: 1, reason: 'Supplier delivery', requestId: randomUUID() };
    expect((await inventory.adjust(id, adjustment, adminToken)).status()).toBe(201);
    const before = await inventory.movements(id, adminToken);
    expect(before.status()).toBe(200);

    // when
    const conflicting = await inventory.adjust(id, { ...adjustment, delta: 2 }, adminToken);
    const belowZero = await inventory.adjust(id, { delta: -(stockQuantity + 2), reason: 'Stock correction', requestId: randomUUID() }, adminToken);

    // then
    expect(conflicting.status()).toBe(409);
    expect(belowZero.status()).toBe(409);
    const stock = await inventory.get(id, adminToken);
    expect(stock.status()).toBe(200);
    expect(await stock.json()).toMatchObject({ availableQuantity: stockQuantity + 1 });
    const after = await inventory.movements(id, adminToken);
    expect(after.status()).toBe(200);
    expect(await after.json()).toEqual(await before.json());
  });
});
