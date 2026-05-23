import type { APIResponse } from '@playwright/test';
import { OllamaClient } from '../../../httpclients/ollama-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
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

function expectSuccessfulToolDefinitionsResponse(response: APIResponse): void {
  expect(response.status()).toBe(200);
  expectJsonResponse(response);
  expectNoStoreCaching(response);
}

function expectSupportedCatalogToolDefinitions(toolDefinitions: OllamaToolDefinition[]): void {
  expect(toolDefinitions.map((tool) => tool.function.name)).toEqual(['get_product_snapshot', 'list_products']);
  expect(toolDefinitions.every((tool) => tool.type === 'function')).toBe(true);
  expectProductSnapshotToolDefinition(toolDefinitions);
  expectListProductsToolDefinition(toolDefinitions);
}

function expectProductSnapshotToolDefinition(toolDefinitions: OllamaToolDefinition[]): void {
  expect(findToolDefinition(toolDefinitions, 'get_product_snapshot').function.parameters.properties).toEqual(
    expect.objectContaining({
      name: expect.objectContaining({ type: 'string' }),
      productId: expect.objectContaining({ type: 'integer' }),
    }),
  );
}

function expectListProductsToolDefinition(toolDefinitions: OllamaToolDefinition[]): void {
  expect(findToolDefinition(toolDefinitions, 'list_products').function.parameters.properties).toEqual(
    expect.objectContaining({
      category: expect.objectContaining({ type: 'string' }),
      inStockOnly: expect.objectContaining({ type: 'boolean' }),
      limit: expect.objectContaining({ type: 'integer' }),
      offset: expect.objectContaining({ type: 'integer' }),
    }),
  );
}

function findToolDefinition(toolDefinitions: OllamaToolDefinition[], name: string): OllamaToolDefinition {
  const toolDefinition = toolDefinitions.find((tool) => tool.function.name === name);

  expect(toolDefinition).toBeDefined();

  return toolDefinition as OllamaToolDefinition;
}
