import { OllamaClient } from '../../../httpclients/ollama-client';
import { expectEventStreamResponse, expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import { OLLAMA_GENERATE_PROMPT, OLLAMA_GENERATE_RESPONSE, OLLAMA_MODEL } from '../../../support/ollama-test-data';
import { parseSseJsonEvents } from '../../../support/sse';
import type { ApiErrorResponse } from '../../../types/auth';
import type { GenerateResponse, GenerateValidationErrorResponse } from '../../../types/ollama';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('POST /api/v1/ollama/generate', () => {
  let ollamaClient: OllamaClient;

  test.beforeEach(({ request }) => {
    ollamaClient = new OllamaClient(request);
  });

  test.describe('200', () => {
    test('streams generated text chunks for a deterministic prompt', async ({ authenticatedUser }) => {
      // given
      const generateRequest = {
        model: OLLAMA_MODEL,
        prompt: OLLAMA_GENERATE_PROMPT,
        think: false,
      };

      // when
      const response = await ollamaClient.generateText(generateRequest, authenticatedUser.token);

      // then
      expectEventStreamResponse(response);

      const events = parseSseJsonEvents<GenerateResponse>(await response.body());
      expect(events.length).toBeGreaterThan(1);
      expect(events.every((event) => event.model === OLLAMA_MODEL)).toBe(true);
      expect(events.filter((event) => event.done)).toHaveLength(1);
      expect(events.at(-1)).toEqual(expect.objectContaining({ done: true }));
      expect(events.map((event) => event.response ?? '').join('')).toBe(OLLAMA_GENERATE_RESPONSE);
      expect(events.filter((event) => !event.done).every((event) => event.created_at)).toBe(true);
    });
  });

  test.describe('400', () => {
    test('rejects blank model and prompt', async ({ authenticatedUser }) => {
      // given
      const generateRequest = {
        model: '',
        prompt: '',
      };

      // when
      const response = await ollamaClient.generateText(generateRequest, authenticatedUser.token);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as GenerateValidationErrorResponse;
      expect(body).toEqual({
        model: 'must not be blank',
        prompt: 'must not be blank',
      });
    });
  });

  test.describe('401', () => {
    test('rejects generated text request without JWT', async () => {
      // given
      const generateRequest = {
        model: OLLAMA_MODEL,
        prompt: OLLAMA_GENERATE_PROMPT,
      };

      // when
      const response = await ollamaClient.generateTextWithoutAuth(generateRequest);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
