import { expect } from '@playwright/test';
import {
  getOperation,
  hasPath,
  requiresSecurityScheme,
  type OpenApiDocument,
  type OpenApiEndpoint,
} from './openapi-document';

export function expectOpenApiMetadata(apiDocs: OpenApiDocument): void {
  expect(apiDocs.openapi).toMatch(/^3\./);
  expect(apiDocs.info?.title).toBeTruthy();
}

export function expectOpenApiPaths(
  apiDocs: OpenApiDocument,
  paths: readonly string[],
): void {
  for (const path of paths) {
    expect(hasPath(apiDocs, path), path).toBe(true);
  }
}

export function expectEndpointsToRequireSecurityScheme(
  apiDocs: OpenApiDocument,
  endpoints: readonly OpenApiEndpoint[],
  schemeName: string,
): void {
  for (const endpoint of endpoints) {
    expectEndpointSecurityScheme(apiDocs, endpoint, schemeName, true);
  }
}

export function expectEndpointsNotToRequireSecurityScheme(
  apiDocs: OpenApiDocument,
  endpoints: readonly OpenApiEndpoint[],
  schemeName: string,
): void {
  for (const endpoint of endpoints) {
    expectEndpointSecurityScheme(apiDocs, endpoint, schemeName, false);
  }
}

function expectEndpointSecurityScheme(
  apiDocs: OpenApiDocument,
  endpoint: OpenApiEndpoint,
  schemeName: string,
  expected: boolean,
): void {
  const operation = getOperation(apiDocs, endpoint);
  const label = endpointLabel(endpoint);

  expect(operation, label).toBeDefined();
  expect(requiresSecurityScheme(apiDocs, operation, schemeName), label).toBe(expected);
}

function endpointLabel(endpoint: OpenApiEndpoint): string {
  return `${endpoint.method.toUpperCase()} ${endpoint.path}`;
}
