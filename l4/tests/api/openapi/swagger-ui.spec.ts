import { expect, test } from '@playwright/test';
import { OpenApiClient } from '../../../httpclients/openapi-client';

test.describe('GET /swagger-ui/index.html', () => {
  let openApiClient: OpenApiClient;

  test.beforeEach(({ request }) => {
    openApiClient = new OpenApiClient(request);
  });

  test.describe('200', () => {
    test('returns the Swagger UI HTML document', async () => {
      // given
      const swaggerUiTitle = /<title>\s*Swagger UI\s*<\/title>/i;

      // when
      const response = await openApiClient.getSwaggerUi();

      // then
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/html');
      await expect(response.text()).resolves.toMatch(swaggerUiTitle);
    });
  });
});
