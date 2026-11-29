import { expect, test } from '../../../fixtures/inventory';
import { InventoryClient } from '../../../httpclients/inventory-client';

test.describe('GET /api/v1/admin/inventory', () => {
  let inventory: InventoryClient;

  test.beforeEach(({ request }) => {
    inventory = new InventoryClient(request);
  });

  test('filters by name, category and stock status with pagination', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, stockQuantity, name, category } = disposableProduct;
    const filters = { search: name.toLowerCase(), category: category.toLowerCase(), size: 1, lowStockThreshold: stockQuantity };

    // when
    const firstPage = await inventory.list(adminToken, { ...filters, status: 'LOW_STOCK', page: 0 });
    const nextPage = await inventory.list(adminToken, { ...filters, status: 'LOW_STOCK', page: 1 });
    const excluded = await inventory.list(adminToken, { ...filters, status: 'IN_STOCK' });
    const wrongName = await inventory.list(adminToken, { ...filters, search: `${name}-absent` });
    const wrongCategory = await inventory.list(adminToken, { ...filters, category: `${category}-absent` });

    // then
    for (const response of [firstPage, nextPage, excluded, wrongName, wrongCategory]) {
      expect(response.status()).toBe(200);
    }
    expect(await firstPage.json()).toMatchObject({
      pageNumber: 0, pageSize: 1, totalElements: 1,
      content: [expect.objectContaining({ productId: id, availableQuantity: stockQuantity, stockStatus: 'LOW_STOCK' })],
    });
    expect(await nextPage.json()).toMatchObject({ pageNumber: 1, totalElements: 1, content: [] });
    for (const response of [excluded, wrongName, wrongCategory]) {
      expect(await response.json()).toMatchObject({ totalElements: 0, content: [] });
    }
  });

  test('requires authentication', async () => {
    // given
    // when
    const response = await inventory.list();

    // then
    expect(response.status()).toBe(401);
  });

  test('requires the administrator role', async ({ disposableUser }) => {
    // given
    const { token } = disposableUser;

    // when
    const response = await inventory.list(token);

    // then
    expect(response.status()).toBe(403);
  });
});
