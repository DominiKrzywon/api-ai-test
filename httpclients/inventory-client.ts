import type { APIRequestContext } from '@playwright/test';

const INVENTORY = '/api/v1/admin/inventory';

interface Adjustment {
  delta: number;
  reason: string;
  requestId: string;
}

interface InventoryFilters {
  search?: string;
  category?: string;
  status?: 'OUT_OF_STOCK' | 'LOW_STOCK' | 'IN_STOCK';
  lowStockThreshold?: number;
  page?: number;
  size?: number;
}

export class InventoryClient {
  constructor(private readonly request: APIRequestContext) {}

  list(token?: string, params?: InventoryFilters) {
    return this.request.get(INVENTORY, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      params: params ? { ...params } : undefined,
    });
  }

  get(productId: number, token: string) {
    return this.request.get(`${INVENTORY}/${productId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  adjust(productId: number, data: Adjustment, token: string) {
    return this.request.post(`${INVENTORY}/${productId}/adjustments`, {
      headers: { Authorization: `Bearer ${token}` },
      data,
    });
  }

  movements(productId: number, token: string) {
    return this.request.get(`${INVENTORY}/${productId}/movements`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}
