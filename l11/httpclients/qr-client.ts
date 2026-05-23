import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { CreateQrRequest } from '../types/qr';

const QR_CREATE_ENDPOINT = '/api/v1/qr/create';

export class QrClient {
  constructor(private readonly request: APIRequestContext) {}

  async createQrCode(createQrRequest: CreateQrRequest, token: string): Promise<APIResponse> {
    return this.request.post(QR_CREATE_ENDPOINT, {
      data: createQrRequest,
      headers: {
        Accept: 'image/png',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createQrCodeWithoutAuth(createQrRequest: CreateQrRequest): Promise<APIResponse> {
    return this.request.post(QR_CREATE_ENDPOINT, {
      data: createQrRequest,
      headers: {
        Accept: 'image/png',
        'Content-Type': 'application/json',
      },
    });
  }
}
