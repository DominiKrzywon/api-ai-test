import { expect, type APIResponse } from '@playwright/test';

export function expectJsonResponse(response: APIResponse): void {
  expect(response.headers()['content-type']).toContain('application/json');
}

export function expectHtmlResponse(response: APIResponse): void {
  expect(response.headers()['content-type']).toContain('text/html');
}

export function expectNoStoreCaching(response: APIResponse): void {
  expect(response.headers()['cache-control']).toContain('no-store');
}
