import type { APIResponse } from '@playwright/test';
import { ProductsClient } from '../../../httpclients/products-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ProductResponse } from '../../../types/products';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/products', () => {
  let productsClient: ProductsClient;

  test.beforeEach(({ request }) => {
    productsClient = new ProductsClient(request);
  });

  test.describe('200', () => {
    test('returns products for an authenticated user', async ({ authenticatedUser }) => {
      // when
      const response = await productsClient.getProducts(authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      await assertProductsResponse(response);
    });
  });

  test.describe('401', () => {
    test('rejects product list request without JWT', async () => {
      // when
      const response = await productsClient.getProductsWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});

async function assertProductsResponse(response: APIResponse): Promise<void> {
  const body = (await response.json()) as ProductResponse[];

  expect(Array.isArray(body)).toBe(true);
  expect(body.length).toBeGreaterThan(0);

  for (const product of body) {
    expect(product.id).toEqual(expect.any(Number));
    expect(product.name).toEqual(expect.any(String));
    expect(product.description).toEqual(expect.any(String));
    expect(product.price).toEqual(expect.any(Number));
    expect(product.stockQuantity).toEqual(expect.any(Number));
    expect(product.category).toEqual(expect.any(String));
    expect(product.imageUrl).toEqual(expect.any(String));
    expect(product.createdAt).toEqual(expect.any(String));
    expect(product.updatedAt).toEqual(expect.any(String));
  }
}
