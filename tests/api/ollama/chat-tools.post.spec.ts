import { OllamaClient } from '../../../httpclients/ollama-client';
import { expectEventStreamResponse, expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import { expectToolChatStreamForBeautyProducts } from '../../../support/assertions/ollama';
import { listProductsTool, OLLAMA_BEAUTY_PROMPT, OLLAMA_MODEL } from '../../../support/ollama-test-data';
import { parseSseJsonEvents } from '../../../support/sse';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ChatResponse, OllamaToolValidationErrorResponse } from '../../../types/ollama';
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
