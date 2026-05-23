import { OllamaClient } from '../../../httpclients/ollama-client';
import { expectEventStreamResponse, expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import { listProductsTool, OLLAMA_BEAUTY_PROMPT, OLLAMA_BEAUTY_RESPONSE, OLLAMA_MODEL } from '../../../support/ollama-test-data';
import { parseSseJsonEvents } from '../../../support/sse';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ChatResponse, OllamaToolValidationErrorResponse, ToolCall } from '../../../types/ollama';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('POST /api/v1/ollama/chat/tools', () => {
  let ollamaClient: OllamaClient;

  test.beforeEach(({ request }) => {
    ollamaClient = new OllamaClient(request);
  });

  test.describe('200', () => {
    test('streams tool call, backend tool result, and final assistant response', async ({ authenticatedUser }) => {
      // given
      const chatRequest = {
        model: OLLAMA_MODEL,
        messages: [{ role: 'user' as const, content: OLLAMA_BEAUTY_PROMPT }],
        tools: [listProductsTool],
      };

      // when
      const response = await ollamaClient.chatWithTools(chatRequest, authenticatedUser.token);

      // then
      expectEventStreamResponse(response);

      const events = parseSseJsonEvents<ChatResponse>(await response.body());
      expectToolChatStreamForBeautyProducts(events);
    });
  });

  test.describe('400', () => {
    test('rejects tool chat request without tool definitions', async ({ authenticatedUser }) => {
      // given
      const chatRequest = {
        model: OLLAMA_MODEL,
        messages: [{ role: 'user' as const, content: OLLAMA_BEAUTY_PROMPT }],
        tools: [],
      };

      // when
      const response = await ollamaClient.chatWithTools(chatRequest, authenticatedUser.token);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as OllamaToolValidationErrorResponse;
      expect(body).toEqual({
        error: 'At least one tool definition is required',
      });
    });
  });

  test.describe('401', () => {
    test('rejects tool chat request without JWT', async () => {
      // given
      const chatRequest = {
        model: OLLAMA_MODEL,
        messages: [{ role: 'user' as const, content: OLLAMA_BEAUTY_PROMPT }],
        tools: [listProductsTool],
      };

      // when
      const response = await ollamaClient.chatWithToolsWithoutAuth(chatRequest);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});

function expectToolChatStreamForBeautyProducts(events: ChatResponse[]): void {
  expectCompletedStreamForModel(events);
  expectListProductsToolCall(events);
  expectListProductsToolResult(events);
  expectFinalBeautyProductsAnswer(events);
}

function expectCompletedStreamForModel(events: ChatResponse[]): void {
  expect(events.length).toBeGreaterThan(1);
  expect(events.every((event) => event.model === OLLAMA_MODEL)).toBe(true);
  expect(events.filter((event) => event.done).length).toBeGreaterThanOrEqual(1);
}

function expectListProductsToolCall(events: ChatResponse[]): void {
  const toolCall = findFirstToolCall(events);

  expect(toolCall.id).toMatch(/^toolcall-[0-9a-f-]+$/);
  expect(toolCall.function).toEqual({
    name: 'list_products',
    arguments: {
      category: 'beauty',
      inStockOnly: true,
      limit: 25,
    },
  });
}

function expectListProductsToolResult(events: ChatResponse[]): void {
  const toolResult = events.find((event) => event.message?.role === 'tool' && event.message.tool_name === 'list_products');

  expect(toolResult?.message?.content).toBeTruthy();
  expect(JSON.parse(toolResult?.message?.content ?? '{}')).toEqual(
    expect.objectContaining({
      page: expect.any(Number),
      products: expect.any(Array),
      size: expect.any(Number),
      total: expect.any(Number),
    }),
  );
}

function expectFinalBeautyProductsAnswer(events: ChatResponse[]): void {
  const answer = events.map((event) => (event.message?.role === 'assistant' ? event.message.content ?? '' : '')).join('');

  expect(answer).toBe(OLLAMA_BEAUTY_RESPONSE);
}

function findFirstToolCall(events: ChatResponse[]): ToolCall {
  const toolCall = events.flatMap((event) => event.message?.tool_calls ?? [])[0];

  expect(toolCall).toBeDefined();

  return toolCall;
}
