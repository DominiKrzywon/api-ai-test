import { OllamaClient } from '../../../httpclients/ollama-client';
import { expectEventStreamResponse, expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import { OLLAMA_CHAT_STATUS_PROMPT, OLLAMA_CHAT_STATUS_RESPONSE, OLLAMA_MODEL } from '../../../support/ollama-test-data';
import { parseSseJsonEvents } from '../../../support/sse';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ChatResponse, ChatValidationErrorResponse } from '../../../types/ollama';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('POST /api/v1/ollama/chat', () => {
  let ollamaClient: OllamaClient;

  test.beforeEach(({ request }) => {
    ollamaClient = new OllamaClient(request);
  });

  test.describe('200', () => {
    test('streams assistant chat chunks for a deterministic prompt', async ({ authenticatedUser }) => {
      // given
      const chatRequest = {
        model: OLLAMA_MODEL,
        messages: [{ role: 'user' as const, content: OLLAMA_CHAT_STATUS_PROMPT }],
        think: false,
      };

      // when
      const response = await ollamaClient.chat(chatRequest, authenticatedUser.token);

      // then
      expectEventStreamResponse(response);

      const events = parseSseJsonEvents<ChatResponse>(await response.body());
      expect(events.length).toBeGreaterThan(1);
      expect(events.every((event) => event.model === OLLAMA_MODEL)).toBe(true);
      expect(events.filter((event) => event.done)).toHaveLength(1);
      expect(events.at(-1)).toEqual(expect.objectContaining({ done: true }));
      expect(events.map((event) => event.message?.content ?? '').join('')).toBe(OLLAMA_CHAT_STATUS_RESPONSE);
      expect(events.filter((event) => event.message?.content).every((event) => event.message?.role === 'assistant')).toBe(true);
    });
  });

  test.describe('400', () => {
    test('rejects empty message history', async ({ authenticatedUser }) => {
      // given
      const chatRequest = {
        model: OLLAMA_MODEL,
        messages: [],
      };

      // when
      const response = await ollamaClient.chat(chatRequest, authenticatedUser.token);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ChatValidationErrorResponse;
      expect(body).toEqual({
        messages: 'At least one message is required',
      });
    });
  });

  test.describe('401', () => {
    test('rejects chat request without JWT', async () => {
      // given
      const chatRequest = {
        model: OLLAMA_MODEL,
        messages: [{ role: 'user' as const, content: OLLAMA_CHAT_STATUS_PROMPT }],
      };

      // when
      const response = await ollamaClient.chatWithoutAuth(chatRequest);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
