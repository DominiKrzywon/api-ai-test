import { expect, test, type APIResponse } from '@playwright/test';
import { TrafficClient } from '../../../httpclients/traffic-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type {
  TrafficLogEntry,
  TrafficLogsResponse,
  TrafficLogsValidationErrorResponse,
} from '../../../types/traffic';

test.describe('GET /api/v1/traffic/logs', () => {
  let trafficClient: TrafficClient;

  test.beforeEach(({ request }) => {
    trafficClient = new TrafficClient(request);
  });

  test.describe('200', () => {
    test('returns public paginated traffic logs with structural fields', async () => {
      // given
      const page = 0;
      const size = 3;

      // when
      const response = await trafficClient.getLogs({ page, size });

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      await assertTrafficLogsPage(response, page, size);
    });
  });

  test.describe('400', () => {
    test('rejects invalid pagination values', async () => {
      // given
      const page = -1;
      const size = 0;

      // when
      const response = await trafficClient.getLogs({ page, size });

      // then
      expect(response.status()).toBe(400);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as TrafficLogsValidationErrorResponse;
      expect(body.error).toBe('Page index must not be less than zero');
    });
  });
});

async function assertTrafficLogsPage(response: APIResponse, expectedPage: number, expectedSize: number): Promise<void> {
  const body = (await response.json()) as TrafficLogsResponse;

  expect(body.pageNumber).toBe(expectedPage);
  expect(body.pageSize).toBe(expectedSize);
  expect(body.totalElements).toEqual(expect.any(Number));
  expect(body.totalPages).toEqual(expect.any(Number));
  expect(Array.isArray(body.content)).toBe(true);
  expect(body.content.length).toBeLessThanOrEqual(expectedSize);

  for (const logEntry of body.content) {
    assertTrafficLogEntry(logEntry);
  }
}

function assertTrafficLogEntry(logEntry: TrafficLogEntry): void {
  expect(logEntry.correlationId).toEqual(expect.any(String));
  expect(logEntry.timestamp).toEqual(expect.any(String));
  expect(Date.parse(logEntry.timestamp)).not.toBeNaN();
  expect(logEntry.method).toEqual(expect.any(String));
  expect(logEntry.path).toEqual(expect.any(String));
  expect(logEntry.status).toEqual(expect.any(Number));
  expect(logEntry.durationMs).toEqual(expect.any(Number));
  expect(logEntry.requestBodyTruncated).toEqual(expect.any(Boolean));
  expect(logEntry.requestBodyOriginalLength).toEqual(expect.any(Number));
  expect(logEntry.requestBodyStoredLength).toEqual(expect.any(Number));
  expect(logEntry.responseBodyTruncated).toEqual(expect.any(Boolean));
  expect(logEntry.responseBodyOriginalLength).toEqual(expect.any(Number));
  expect(logEntry.responseBodyStoredLength).toEqual(expect.any(Number));
}
