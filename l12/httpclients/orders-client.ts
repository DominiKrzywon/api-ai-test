import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { OrderStatus, ShippingAddress } from '../types/orders';

const ORDERS_ENDPOINT = '/api/v1/orders';

export class OrdersClient {
  constructor(private readonly request: APIRequestContext) {}

  async getAdminOrders(token: string): Promise<APIResponse> {
    return this.request.get(`${ORDERS_ENDPOINT}/admin`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createOrder(data: ShippingAddress, token: string): Promise<APIResponse> {
    return this.request.post(ORDERS_ENDPOINT, {
      data,
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getOrders(token: string): Promise<APIResponse> {
    return this.request.get(ORDERS_ENDPOINT, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getOrder(id: number, token: string): Promise<APIResponse> {
    return this.request.get(`${ORDERS_ENDPOINT}/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async updateStatus(id: number, status: OrderStatus, token: string): Promise<APIResponse> {
    return this.request.put(`${ORDERS_ENDPOINT}/${id}/status`, {
      data: JSON.stringify(status),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    });
  }

  async cancelOrder(id: number, token: string): Promise<APIResponse> {
    return this.request.post(`${ORDERS_ENDPOINT}/${id}/cancel`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
