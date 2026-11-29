import { expect, test } from '@playwright/test';
import { expectHtmlResponse } from '../../../support/assertions/http';

test.describe('GET /swagger-ui/index.html', () => {
  test.describe('200', () => {
    test('returns Swagger UI HTML', async ({ request }) => {
      // given

      // when
      const response = await request.get('/swagger-ui/index.html');

      // then
      expect(response.status()).toBe(200);
      expectHtmlResponse(response);
    });
  });
});
