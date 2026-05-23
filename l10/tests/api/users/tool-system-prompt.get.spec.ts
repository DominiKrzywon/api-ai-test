import { UsersClient } from '../../../httpclients/users-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { ToolSystemPromptResponse } from '../../../types/users';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('GET /api/v1/users/tool-system-prompt', () => {
  let usersClient: UsersClient;

  test.beforeEach(({ request }) => {
    usersClient = new UsersClient(request);
  });

  test.describe('200', () => {
    test('returns current user tool system prompt', async ({ authenticatedUser }) => {
      // when
      const response = await usersClient.getToolSystemPrompt(authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ToolSystemPromptResponse;
      expect(body.toolSystemPrompt).toEqual(expect.any(String));
    });
  });

  test.describe('401', () => {
    test('rejects tool system prompt request without JWT', async () => {
      // when
      const response = await usersClient.getToolSystemPromptWithoutAuth();

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});
