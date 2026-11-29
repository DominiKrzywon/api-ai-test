import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ToolSystemPromptResponse, ToolSystemPromptValidationErrorResponse } from '../../../types/users';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('PUT /api/v1/users/tool-system-prompt', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('updates and persists current user tool system prompt', async ({ authenticatedUser }) => {
      // given
      const prompt = `Tool system prompt ${authenticatedUser.user.username}`;

      // when
      const response = await usersClient.updateToolSystemPrompt(prompt, authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ToolSystemPromptResponse;
      expect(body.toolSystemPrompt).toBe(prompt);

      const getResponse = await usersClient.getToolSystemPrompt(authenticatedUser.token);
      expect(getResponse.status()).toBe(200);

      const persistedBody = (await getResponse.json()) as ToolSystemPromptResponse;
      expect(persistedBody.toolSystemPrompt).toBe(prompt);
    });
  });

  test.describe('400', () => {
    test('rejects tool system prompt longer than the documented maximum', async ({ authenticatedUser }) => {
      // given
      const tooLongPrompt = 'x'.repeat(5001);

      // when
      const response = await usersClient.updateToolSystemPrompt(tooLongPrompt, authenticatedUser.token);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ToolSystemPromptValidationErrorResponse;
      expect(body.toolSystemPrompt).toBe('Tool system prompt must be at most 5000 characters');
    });
  });

  test.describe('401', () => {
    test('rejects tool system prompt update without JWT', async () => {
      // given
      const prompt = 'Tool system prompt without authentication';

      // when
      const response = await usersClient.updateToolSystemPromptWithoutAuth(prompt);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
