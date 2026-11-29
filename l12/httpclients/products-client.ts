import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { CreateProductRequest } from '../types/products';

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

  async createProduct(product: CreateProductRequest, token: string): Promise<APIResponse> {
    return this.request.post(PRODUCTS_ENDPOINT, {
      data: product,
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async deleteProduct(id: number, token: string): Promise<APIResponse> {
    return this.request.delete(`${PRODUCTS_ENDPOINT}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async updateProduct(
    id: number,
    changes: Partial<CreateProductRequest>,
    token: string,
  ): Promise<APIResponse> {
    return this.request.put(`${PRODUCTS_ENDPOINT}/${id}`, {
      data: changes,
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
