import { expect, type APIResponse } from '@playwright/test';

export function expectJsonResponse(response: APIResponse): void {
  expect(response.headers()['content-type']).toContain('application/json');
}

export function expectHtmlResponse(response: APIResponse): void {
  expect(response.headers()['content-type']).toContain('text/html');
}

export function expectEventStreamResponse(response: APIResponse): void {
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/event-stream');
  expectNoStoreCaching(response);
}

export function expectNoStoreCaching(response: APIResponse): void {
  expect(response.headers()['cache-control']).toContain('no-store');
}
