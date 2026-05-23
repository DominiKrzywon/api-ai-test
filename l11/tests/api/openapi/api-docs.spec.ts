import { expect, test } from '@playwright/test';
import {
  BEARER_AUTH_SCHEME,
  PROTECTED_ENDPOINTS,
  PUBLIC_ENDPOINTS,
  PUBLIC_PATHS,
} from '../../../support/openapi/expected-api-contract';
import type { OpenApiDocument } from '../../../support/openapi/openapi-document';
import {
  expectEndpointsNotToRequireSecurityScheme,
  expectEndpointsToRequireSecurityScheme,
  expectOpenApiMetadata,
  expectOpenApiPaths,
} from '../../../support/openapi/openapi-assertions';
import { expectJsonResponse } from '../../../support/assertions/http';

test.describe('GET /v3/api-docs', () => {
  test.describe('200', () => {
    test('returns OpenAPI documentation with expected paths and security declarations', async ({ request }) => {
      // given

      // when
      const response = await request.get('/v3/api-docs');

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);

      const apiDocs = JSON.parse(await response.text()) as OpenApiDocument;
      expectOpenApiMetadata(apiDocs);
      expectOpenApiPaths(apiDocs, PUBLIC_PATHS);
      expectEndpointsToRequireSecurityScheme(apiDocs, PROTECTED_ENDPOINTS, BEARER_AUTH_SCHEME);
      expectEndpointsNotToRequireSecurityScheme(apiDocs, PUBLIC_ENDPOINTS, BEARER_AUTH_SCHEME);
    });
  });
});
