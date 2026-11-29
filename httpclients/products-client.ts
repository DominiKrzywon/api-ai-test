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

  async searchProducts(params: { q: string; inStock: boolean }, token: string): Promise<APIResponse> {
    return this.request.get(`${PRODUCTS_ENDPOINT}/search`, {
      params,
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async exportCsv(token: string): Promise<APIResponse> {
    return this.request.get('/api/v1/admin/products/export', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'text/csv' },
    });
  }

  async importCsv(csv: string, dryRun: boolean, token: string): Promise<APIResponse> {
    return this.request.post('/api/v1/admin/products/import', {
      params: { dryRun },
      multipart: { file: { name: 'products.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) } },
      headers: { Authorization: `Bearer ${token}` },
    });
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
