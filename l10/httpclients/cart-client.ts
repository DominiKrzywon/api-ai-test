import type { APIRequestContext, APIResponse } from '@playwright/test';

const CART_ENDPOINT = '/api/v1/cart';

export class CartClient {
  constructor(private readonly request: APIRequestContext) {}

  async getCart(token: string): Promise<APIResponse> {
    return this.request.get(CART_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getCartWithoutAuth(): Promise<APIResponse> {
    return this.request.get(CART_ENDPOINT);
  }

  async clearCart(token: string): Promise<APIResponse> {
    return this.request.delete(CART_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async clearCartWithoutAuth(): Promise<APIResponse> {
    return this.request.delete(CART_ENDPOINT);
  }
}
