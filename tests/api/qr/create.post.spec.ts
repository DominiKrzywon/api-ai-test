import type { APIResponse } from '@playwright/test';
import { QrClient } from '../../../httpclients/qr-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { ApiErrorResponse } from '../../../types/auth';
import type { CreateQrValidationErrorResponse } from '../../../types/qr';
import { expect, test } from '../../../fixtures/authenticated-user';

test.describe('POST /api/v1/qr/create', () => {
  let qrClient: QrClient;

  test.beforeEach(({ request }) => {
    qrClient = new QrClient(request);
  });

  test.describe('200', () => {
    test('creates a PNG QR code for authenticated user text', async ({ authenticatedUser }) => {
      // given
      const text = `https://awesome-testing.com/qr/${authenticatedUser.user.username}`;

      // when
      const response = await qrClient.createQrCode({ text }, authenticatedUser.token);

      // then
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('image/png');
      expectNoStoreCaching(response);

      await assertPngQrResponse(response);
    });
  });

  test.describe('400', () => {
    test('rejects blank QR text', async ({ authenticatedUser }) => {
      // given
      const text = '';

      // when
      const response = await qrClient.createQrCode({ text }, authenticatedUser.token);

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as CreateQrValidationErrorResponse;
      expect(body).toEqual({
        text: 'Text is required',
      });
    });
  });

  test.describe('401', () => {
    test('rejects QR creation without JWT', async () => {
      // given
      const text = 'https://awesome-testing.com/qr/without-auth';

      // when
      const response = await qrClient.createQrCodeWithoutAuth({ text });

      // then
      expect(response.status()).toBe(401);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as ApiErrorResponse;
      expect(body.message).toBe('Unauthorized');
    });
  });
});

async function assertPngQrResponse(response: APIResponse): Promise<void> {
  const body = await response.body();

  expect(body.length).toBeGreaterThan(0);
  expect(body.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  expect(body.readUInt32BE(16)).toBe(400);
  expect(body.readUInt32BE(20)).toBe(400);
}
