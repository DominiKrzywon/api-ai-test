import { expect, test } from '@playwright/test';
import {
  bearerAuthSchema,
  bearerAuthSecurity,
  protectedOpenApiOperations,
  publicOpenApiOperations,
} from '../../../contracts/openapi-contract';
import { OpenApiClient } from '../../../httpclients/openapi-client';
import { expectJsonResponse } from '../../../support/assertions/http';
import { expectOperationsSecurity, expectSchema } from '../../../support/assertions/openapi';
import { getOpenApiSecurityScheme, parseOpenApiDocument } from '../../../types/openapi';

test.describe('GET /v3/api-docs', () => {
  let openApiClient: OpenApiClient;

  test.beforeEach(({ request }) => {
    openApiClient = new OpenApiClient(request);
  });

  test.describe('200', () => {
    test('returns the expected paths and security declarations', async () => {
      // given
      // when
      const response = await openApiClient.getApiDocs();

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);

      const document = parseOpenApiDocument(await response.json());
      expect(document.openapi).toMatch(/^3\./);
      expect(document.info.title).not.toHaveLength(0);
      expect(document.paths).toEqual(expect.any(Object));
      expectSchema(getOpenApiSecurityScheme(document, 'bearerAuth'), bearerAuthSchema);
      expectOperationsSecurity(document, protectedOpenApiOperations, bearerAuthSecurity);
      expectOperationsSecurity(document, publicOpenApiOperations, undefined);
    });
  });
});
