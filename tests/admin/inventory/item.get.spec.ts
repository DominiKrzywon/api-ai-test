import { randomUUID } from "node:crypto";
import { expect, test } from "../../../fixtures/inventory";
import { InventoryClient } from "../../../httpclients/inventory-client";

test.describe("GET /api/v1/admin/inventory/{productId}", () => {
  let inventory: InventoryClient;

  test.beforeEach(({ request }) => {
    inventory = new InventoryClient(request);
  });

  test("classifies stock at zero and on either side of the default threshold", async ({
    adminToken,
    disposableProduct,
  }) => {
    // given
    const { id, stockQuantity } = disposableProduct;
    expect(stockQuantity).toBe(5);

    // when
    const atThreshold = await inventory.get(id, adminToken);
    expect(
      (
        await inventory.adjust(
          id,
          { delta: 1, reason: "Replenishment", requestId: randomUUID() },
          adminToken,
        )
      ).status(),
    ).toBe(201);
    const aboveThreshold = await inventory.get(id, adminToken);
    expect(
      (
        await inventory.adjust(
          id,
          { delta: -6, reason: "Stock correction", requestId: randomUUID() },
          adminToken,
        )
      ).status(),
    ).toBe(201);
    const empty = await inventory.get(id, adminToken);

    // then
    for (const response of [atThreshold, aboveThreshold, empty]) {
      expect(response.status()).toBe(200);
    }
    expect(await atThreshold.json()).toMatchObject({
      productId: id,
      availableQuantity: 5,
      stockStatus: "LOW_STOCK",
    });
    expect(await aboveThreshold.json()).toMatchObject({
      productId: id,
      availableQuantity: 6,
      stockStatus: "IN_STOCK",
    });
    expect(await empty.json()).toMatchObject({
      productId: id,
      availableQuantity: 0,
      stockStatus: "OUT_OF_STOCK",
    });
  });

  test("returns 404 for an unknown product", async ({ adminToken }) => {
    // given
    const missingProductId = 0;

    // when
    const response = await inventory.get(missingProductId, adminToken);

    // then
    expect(response.status()).toBe(404);
  });
});
