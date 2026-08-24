import { expect } from '@playwright/test';
import type { OpenApiOperationContract } from '../../contracts/openapi-contract';
import {
  getOpenApiOperationSecurity,
  type OpenApiDocument,
  type OpenApiSecurityRequirement,
  type OpenApiSecurityScheme,
} from '../../types/openapi';

export function expectSchema(
  actualSchema: OpenApiSecurityScheme,
  expectedSchema: OpenApiSecurityScheme,
): void {
  expect(actualSchema).toEqual(expectedSchema);
}

export function expectOperationsSecurity(
  document: OpenApiDocument,
  operations: OpenApiOperationContract[],
  expectedSecurity: OpenApiSecurityRequirement[] | undefined,
): void {
  for (const operation of operations) {
    expect(getOpenApiOperationSecurity(document, operation.path, operation.method)).toEqual(expectedSecurity);
  }
}
