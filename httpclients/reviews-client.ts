import type { APIRequestContext, APIResponse } from '@playwright/test';

interface ReviewContent {
  rating: number;
  title: string;
  body: string;
}

export class ReviewsClient {
  constructor(private readonly request: APIRequestContext) {}

  async list(productId: number, token: string): Promise<APIResponse> {
    return this.request.get(`/api/v1/products/${productId}/reviews`, { headers: this.auth(token) });
  }

  async summary(productId: number, token: string): Promise<APIResponse> {
    return this.request.get(`/api/v1/products/${productId}/reviews/summary`, { headers: this.auth(token) });
  }

  async mine(productId: number, token: string): Promise<APIResponse> {
    return this.request.get(`/api/v1/products/${productId}/reviews/mine`, { headers: this.auth(token) });
  }

  async create(productId: number, data: ReviewContent, token: string): Promise<APIResponse> {
    return this.request.post(`/api/v1/products/${productId}/reviews`, { data, headers: this.auth(token) });
  }

  async updateMine(productId: number, data: ReviewContent, token: string): Promise<APIResponse> {
    return this.request.put(`/api/v1/products/${productId}/reviews/mine`, { data, headers: this.auth(token) });
  }

  async deleteMine(productId: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/api/v1/products/${productId}/reviews/mine`, { headers: this.auth(token) });
  }

  async listAdmin(token: string): Promise<APIResponse> {
    return this.request.get('/api/v1/admin/reviews', { headers: this.auth(token) });
  }

  async approve(id: number, token: string): Promise<APIResponse> {
    return this.request.put(`/api/v1/admin/reviews/${id}/moderation`, {
      data: { decision: 'APPROVED' },
      headers: this.auth(token),
    });
  }

  private auth(token: string) {
    return { Authorization: `Bearer ${token}` };
  }
}
