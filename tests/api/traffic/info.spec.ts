import { expect, test } from '@playwright/test';
import { TrafficClient } from '../../../httpclients/traffic-client';
import { expectJsonResponse, expectNoStoreCaching } from '../../../support/assertions/http';
import type { TrafficInfoResponse } from '../../../types/traffic';

test.describe('GET /api/v1/traffic/info', () => {
  let trafficClient: TrafficClient;

  test.beforeEach(({ request }) => {
    trafficClient = new TrafficClient(request);
  });

  test.describe('200', () => {
    test('returns public traffic websocket information', async () => {
      // when
      const response = await trafficClient.getInfo();

      // then
      expect(response.status()).toBe(200);
      expectJsonResponse(response);
      expectNoStoreCaching(response);

      const body = (await response.json()) as TrafficInfoResponse;
      expect(body).toEqual({
        webSocketEndpoint: '/api/v1/ws-traffic',
        topic: '/topic/traffic',
        description:
          'Connect to the WebSocket endpoint and subscribe to the topic to receive real-time HTTP traffic events',
      });
    });
  });
});
