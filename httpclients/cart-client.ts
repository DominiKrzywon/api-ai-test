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

  async addItem(productId: number, quantity: number, token: string): Promise<APIResponse> {
    return this.request.post(`${CART_ENDPOINT}/items`, {
      data: { productId, quantity },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async updateItem(productId: number, quantity: number, token: string): Promise<APIResponse> {
    return this.request.put(`${CART_ENDPOINT}/items/${productId}`, {
      data: { quantity },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async removeItem(productId: number, token: string): Promise<APIResponse> {
    return this.request.delete(`${CART_ENDPOINT}/items/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getTaxPreview(country: string, token: string): Promise<APIResponse> {
    return this.request.get(`${CART_ENDPOINT}/tax-preview`, {
      params: { country },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async applyCoupon(code: string, token: string): Promise<APIResponse> {
    return this.request.put(`${CART_ENDPOINT}/coupon`, {
      data: { code },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async removeCoupon(token: string): Promise<APIResponse> {
    return this.request.delete(`${CART_ENDPOINT}/coupon`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async applyGiftCard(code: string, token: string): Promise<APIResponse> {
    return this.request.put(`${CART_ENDPOINT}/gift-card`, {
      data: { code },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async removeGiftCard(token: string): Promise<APIResponse> {
    return this.request.delete(`${CART_ENDPOINT}/gift-card`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async applyLoyaltyPoints(points: number, token: string): Promise<APIResponse> {
    return this.request.put(`${CART_ENDPOINT}/loyalty-points`, {
      data: { points },
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async removeLoyaltyPoints(token: string): Promise<APIResponse> {
    return this.request.delete(`${CART_ENDPOINT}/loyalty-points`, {
      headers: { Authorization: `Bearer ${token}` },
    });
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
