import { expect, test } from '../../../fixtures/course-cart';
import { ProductsClient } from '../../../httpclients/products-client';

test.describe('GET /api/v1/products/search', () => {
  let products: ProductsClient;

  test.beforeEach(({ request }) => {
    products = new ProductsClient(request);
  });

  test('finds an in-stock catalog product by name', async ({ authenticatedUser, catalogProduct }) => {
    // given
    const { token } = authenticatedUser;

    // when
    const response = await products.searchProducts({ q: catalogProduct.name, inStock: true }, token);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
      content: expect.arrayContaining([expect.objectContaining({ id: catalogProduct.id, name: catalogProduct.name })]),
      facets: { categories: expect.any(Array) },
    });
  });
});
