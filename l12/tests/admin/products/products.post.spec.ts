import { expect, test } from '../../../fixtures/authenticated-admin';
import { generateProduct } from '../../../generator/product-generator';
import { ProductsClient } from '../../../httpclients/products-client';
import type { ProductResponse } from '../../../types/products';

test.describe('POST /api/v1/products', () => {
  let productsClient: ProductsClient;

  test.beforeEach(({ request }) => {
    productsClient = new ProductsClient(request);
  });

  test('creates a product visible in the catalog', async ({ adminToken }) => {
    // given
    const product = generateProduct();

    // when
    const response = await productsClient.createProduct(product, adminToken);

    // then
    expect(response.status()).toBe(201);
    const created = (await response.json()) as ProductResponse;
    expect(created.id).toEqual(expect.any(Number));

    try {
      expect(created).toMatchObject(product);
      const catalogResponse = await productsClient.getProduct(created.id, adminToken);
      expect(catalogResponse.status()).toBe(200);
      expect(await catalogResponse.json()).toMatchObject({ id: created.id, ...product });
    } finally {
      const cleanup = await productsClient.deleteProduct(created.id, adminToken);
      expect(cleanup.status(), 'Disposable product cleanup status').toBe(204);
    }
  });

  test('rejects a product with a blank name and a negative price', async ({ adminToken }) => {
    // given
    const product = { ...generateProduct(), name: '', price: -1 };

    // when
    const response = await productsClient.createProduct(product, adminToken);

    // then
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({
      name: expect.any(String),
      price: expect.any(String),
    });
  });
});
