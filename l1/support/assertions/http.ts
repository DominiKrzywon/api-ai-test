import { expect } from '@playwright/test';
import type { HttpResponse } from '../../types/http';

export function expectJsonResponse(response: HttpResponse): void {
  expect(response.headers['content-type']).toContain('application/json');
}

export function expectNoStoreCaching(response: HttpResponse): void {
  expect(response.headers['cache-control']).toContain('no-store');
}
