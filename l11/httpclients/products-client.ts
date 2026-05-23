import type { APIRequestContext, APIResponse } from '@playwright/test';

const PRODUCTS_ENDPOINT = '/api/v1/products';

export class ProductsClient {
  constructor(private readonly request: APIRequestContext) {}

  async getProducts(token: string): Promise<APIResponse> {
    return this.request.get(PRODUCTS_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getProductsWithoutAuth(): Promise<APIResponse> {
    return this.request.get(PRODUCTS_ENDPOINT);
  }

  async getProduct(id: number, token: string): Promise<APIResponse> {
    return this.request.get(`${PRODUCTS_ENDPOINT}/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getProductWithoutAuth(id: number): Promise<APIResponse> {
    return this.request.get(`${PRODUCTS_ENDPOINT}/${id}`);
  }
}
