import { expect, test } from '../../../fixtures/disposable-product';
import { ProductsClient } from '../../../httpclients/products-client';

test.describe('DELETE /api/v1/products/{id}', () => {
  let productsClient: ProductsClient;

  test.beforeEach(({ request }) => {
    productsClient = new ProductsClient(request);
  });

  test('returns 204 and removes an existing product', async ({ adminToken, disposableProduct }) => {
    // given
    const { id } = disposableProduct;

    // when
    const response = await productsClient.deleteProduct(id, adminToken);

    // then
    expect(response.status()).toBe(204);
    expect((await response.body()).length).toBe(0);

    const catalogResponse = await productsClient.getProduct(id, adminToken);
    expect(catalogResponse.status()).toBe(404);
  });

  test('returns 404 when deleting a product that was already removed', async ({ adminToken, disposableProduct }) => {
    // given
    const { id } = disposableProduct;
    const removed = await productsClient.deleteProduct(id, adminToken);
    expect(removed.status()).toBe(204);

    // when
    const response = await productsClient.deleteProduct(id, adminToken);

    // then
    expect(response.status()).toBe(404);
  });
});
