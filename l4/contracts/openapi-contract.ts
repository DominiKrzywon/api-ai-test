import type { OpenApiHttpMethod, OpenApiSecurityRequirement, OpenApiSecurityScheme } from '../types/openapi';

export interface OpenApiOperationContract {
  method: OpenApiHttpMethod;
  path: string;
}

export const bearerAuthSchema: OpenApiSecurityScheme = {
  type: 'http',
  name: 'bearerAuth',
  scheme: 'bearer',
  bearerFormat: 'JWT',
};

export const bearerAuthSecurity: OpenApiSecurityRequirement[] = [{ bearerAuth: [] }];

export const protectedOpenApiOperations: OpenApiOperationContract[] = [
  { method: 'get', path: '/api/v1/users/me' },
  { method: 'get', path: '/api/v1/users' },
  { method: 'get', path: '/api/v1/cart' },
  { method: 'get', path: '/api/v1/orders' },
];

export const publicOpenApiOperations: OpenApiOperationContract[] = [
  { method: 'post', path: '/api/v1/users/signin' },
  { method: 'post', path: '/api/v1/users/password/forgot' },
];
