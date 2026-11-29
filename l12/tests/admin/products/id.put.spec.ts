import { mergeTests } from '@playwright/test';
import { expect, test as productTest } from '../../../fixtures/disposable-product';
import { test as userTest } from '../../../fixtures/disposable-user';
import { ProductsClient } from '../../../httpclients/products-client';

const test = mergeTests(productTest, userTest);

test.describe('PUT /api/v1/products/{id}', () => {
  let productsClient: ProductsClient;

  test.beforeEach(({ request }) => {
    productsClient = new ProductsClient(request);
  });

  test('updates an existing product and persists the changes', async ({ adminToken, disposableProduct }) => {
    // given
    const { id, name } = disposableProduct;
    const changes = { description: 'Updated by the L12 admin suite', price: 24.99 };

    // when
    const response = await productsClient.updateProduct(id, changes, adminToken);

    // then
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ id, name, ...changes });

    const catalogResponse = await productsClient.getProduct(id, adminToken);
    expect(catalogResponse.status()).toBe(200);
    expect(await catalogResponse.json()).toMatchObject({ id, name, ...changes });
  });

  test('rejects product changes from a client', async ({ disposableProduct, disposableUser }) => {
    // given
    const { id, price } = disposableProduct;

    // when
    const response = await productsClient.updateProduct(id, { price: 24.99 }, disposableUser.token);

    // then
    expect(response.status()).toBe(403);
    const saved = await productsClient.getProduct(id, disposableUser.token);
    expect(saved.status()).toBe(200);
    expect(await saved.json()).toMatchObject({ id, price });
  });
});
