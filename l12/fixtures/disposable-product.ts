import { expect, test as adminTest } from './authenticated-admin';
import { generateProduct } from '../generator/product-generator';
import { ProductsClient } from '../httpclients/products-client';
import type { ProductResponse } from '../types/products';

const test = adminTest.extend<{ disposableProduct: ProductResponse }>({
  disposableProduct: async ({ request, adminToken }, use) => {
    const products = new ProductsClient(request);
    const response = await products.createProduct(generateProduct(), adminToken);
    expect(response.status(), 'Create product fixture').toBe(201);

    const product = (await response.json()) as ProductResponse;
    expect(product.id).toEqual(expect.any(Number));

    try {
      await use(product);
    } finally {
      const cleanup = await products.deleteProduct(product.id, adminToken);
      expect([204, 404], 'Disposable product cleanup status').toContain(cleanup.status());
    }
  },
});

export { expect, test };
