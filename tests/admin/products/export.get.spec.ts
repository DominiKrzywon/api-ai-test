import { expect, test } from '../../../fixtures/disposable-product';
import { ProductsClient } from '../../../httpclients/products-client';

test.describe('GET /api/v1/admin/products/export', () => {
  let products: ProductsClient;

  test.beforeEach(({ request }) => {
    products = new ProductsClient(request);
  });

  test('exports the catalog with the disposable product', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, name } = disposableProduct;

    // when
    const response = await products.exportCsv(adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/csv');
    const lines = (await response.text()).split(/\r?\n/);
    expect(lines[0]).toBe('id,name,description,price,stockQuantity,category,imageUrl');
    expect(lines.some((line) => line.startsWith(`${id},${name},`))).toBe(true);
  });
});
