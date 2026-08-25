import { OllamaClient } from '../../../httpclients/ollama-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import {
  expectSuccessfulToolDefinitionsResponse,
  expectSupportedCatalogToolDefinitions,
} from '../../../support/assertions/ollama';
import type { ApiErrorResponse } from '../../../types/auth';
import type { OllamaToolDefinition } from '../../../types/ollama';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/ollama/chat/tools/definitions', () => {
  let ollamaClient: OllamaClient;

  test.beforeEach(({ request }) => {
    ollamaClient = new OllamaClient(request);
  });

  test.describe('200', () => {
    test('returns supported Ollama tool definitions for authenticated user', async ({ authenticatedUser }) => {
      // when
      const response = await ollamaClient.getToolDefinitions(authenticatedUser.token);

      // then
      expectSuccessfulToolDefinitionsResponse(response);

      const body = (await response.json()) as OllamaToolDefinition[];
      expectSupportedCatalogToolDefinitions(body);
    });
  });

  test.describe('401', () => {
    test('rejects tool definition request without JWT', async () => {
      // given
      const expectedMessage = 'Unauthorized';

      // when
      const response = await ollamaClient.getToolDefinitionsWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe(expectedMessage);
    });
  });
});
