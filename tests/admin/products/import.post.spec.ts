import { expect, test } from '../../../fixtures/disposable-product';
import { ProductsClient } from '../../../httpclients/products-client';

test.describe('POST /api/v1/admin/products/import', () => {
  let products: ProductsClient;

  test.beforeEach(({ request }) => {
    products = new ProductsClient(request);
  });

  test('persists a CSV update to a disposable product', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, name, description, price, stockQuantity, category } = disposableProduct;
    const updatedName = `${name} via CSV`;
    const csv = [
      'id,name,description,price,stockQuantity,category',
      `${id},${updatedName},${description},${price},${stockQuantity},${category}`,
    ].join('\r\n');

    // when
    const response = await products.importCsv(csv, false, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ dryRun: false, applied: true, updated: 1, errors: [] });
    const saved = await products.getProduct(id, adminToken);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ name: updatedName });
  });

  test('validates a CSV update in dry run and leaves the product unchanged', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, name, price, stockQuantity, category } = disposableProduct;
    const csv = [
      'id,name,description,price,stockQuantity,category',
      `${id},${name} updated,Updated from CSV,${price},${stockQuantity},${category}`,
    ].join('\r\n');

    // when
    const response = await products.importCsv(csv, true, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ dryRun: true, applied: false, updated: 1, errors: [] });
    const saved = await products.getProduct(id, adminToken);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ name });
  });
});
