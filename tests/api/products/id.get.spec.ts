import type { APIResponse } from '@playwright/test';
import { ProductsClient } from '../../../httpclients/products-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ProductResponse } from '../../../types/products';
import { expect, test } from '../../../fixtures/authenticated-user';

const MISSING_PRODUCT_ID = 999_999_999;

test.describe('GET /api/v1/products/{id}', () => {
  let productsClient: ProductsClient;

  test.beforeEach(({ request }) => {
    productsClient = new ProductsClient(request);
  });

  test.describe('200', () => {
    test('returns a product by id for an authenticated user', async ({ authenticatedUser }) => {
      // given
      const product = await getFirstProduct(productsClient, authenticatedUser.token);

      // when
      const response = await productsClient.getProduct(product.id, authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ProductResponse;
      expect(body).toEqual(product);
    });
  });

  test.describe('401', () => {
    test('rejects product request without JWT', async () => {
      // when
      const response = await productsClient.getProductWithoutAuth(1);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });

  test.describe('404', () => {
    test('returns not found for a missing product id', async ({ authenticatedUser }) => {
      // when
      const response = await productsClient.getProduct(MISSING_PRODUCT_ID, authenticatedUser.token);

      // then
      expect(response.status()).toBe(404);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Product not found');
    });
  });
});

async function getFirstProduct(productsClient: ProductsClient, token: string): Promise<ProductResponse> {
  const response = await productsClient.getProducts(token);
  expect(response.status()).toBe(200);

  const products = (await response.json()) as ProductResponse[];
  expect(products.length).toBeGreaterThan(0);

  return products[0];
}
