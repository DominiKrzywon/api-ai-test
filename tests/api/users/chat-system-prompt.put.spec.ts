import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ChatSystemPromptResponse, ChatSystemPromptValidationErrorResponse } from '../../../types/users';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('PUT /api/v1/users/chat-system-prompt', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('updates and persists current user chat system prompt', async ({ authenticatedUser }) => {
      // given
      const prompt = `Chat system prompt ${authenticatedUser.user.username}`;

      // when
      const response = await usersClient.updateChatSystemPrompt(prompt, authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ChatSystemPromptResponse;
      expect(body.chatSystemPrompt).toBe(prompt);

      const getResponse = await usersClient.getChatSystemPrompt(authenticatedUser.token);
      expect(getResponse.status()).toBe(200);

      const persistedBody = (await getResponse.json()) as ChatSystemPromptResponse;
      expect(persistedBody.chatSystemPrompt).toBe(prompt);
    });
  });

  test.describe('400', () => {
    test('rejects chat system prompt longer than the documented maximum', async ({ authenticatedUser }) => {
      // given
      const tooLongPrompt = 'x'.repeat(5001);

      // when
      const response = await usersClient.updateChatSystemPrompt(tooLongPrompt, authenticatedUser.token);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ChatSystemPromptValidationErrorResponse;
      expect(body.chatSystemPrompt).toBe('Chat system prompt must be at most 5000 characters');
    });
  });

  test.describe('401', () => {
    test('rejects chat system prompt update without JWT', async () => {
      // given
      const prompt = 'Chat system prompt without authentication';

      // when
      const response = await usersClient.updateChatSystemPromptWithoutAuth(prompt);

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
