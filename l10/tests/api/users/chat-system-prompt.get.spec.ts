import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ChatSystemPromptResponse } from '../../../types/users';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/users/chat-system-prompt', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('returns current user chat system prompt', async ({ authenticatedUser }) => {
      // when
      const response = await usersClient.getChatSystemPrompt(authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ChatSystemPromptResponse;
      expect(body.chatSystemPrompt).toEqual(expect.any(String));
    });
  });

  test.describe('401', () => {
    test('rejects chat system prompt request without JWT', async () => {
      // when
      const response = await usersClient.getChatSystemPromptWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
