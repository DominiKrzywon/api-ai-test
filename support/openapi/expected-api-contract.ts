import type { OpenApiEndpoint } from './openapi-document';

export const BEARER_AUTH_SCHEME = 'bearerAuth';

export const PUBLIC_PATHS = [
  '/api/v1/users/signin',
  '/api/v1/users/password/forgot',
] as const;

export const PROTECTED_ENDPOINTS = [
  { method: 'get', path: '/api/v1/users/me' },
  { method: 'get', path: '/api/v1/users' },
  { method: 'get', path: '/api/v1/cart' },
  { method: 'get', path: '/api/v1/orders' },
] as const satisfies readonly OpenApiEndpoint[];

export const PUBLIC_ENDPOINTS = [
  { method: 'post', path: '/api/v1/users/signin' },
  { method: 'post', path: '/api/v1/users/password/forgot' },
] as const satisfies readonly OpenApiEndpoint[];
