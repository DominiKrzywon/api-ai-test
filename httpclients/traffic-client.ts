import type { APIRequestContext, APIResponse } from '@playwright/test';

const TRAFFIC_INFO_ENDPOINT = '/api/v1/traffic/info';
const TRAFFIC_LOGS_ENDPOINT = '/api/v1/traffic/logs';

interface TrafficLogsQuery {
  page?: number;
  size?: number;
  clientSessionId?: string;
  method?: string;
  status?: number;
  pathContains?: string;
  text?: string;
  from?: string;
  to?: string;
}

export class TrafficClient {
  constructor(private readonly request: APIRequestContext) {}

  async getInfo(): Promise<APIResponse> {
    return this.request.get(TRAFFIC_INFO_ENDPOINT);
  }

  async getLogs(params?: TrafficLogsQuery): Promise<APIResponse> {
    return this.request.get(TRAFFIC_LOGS_ENDPOINT, {
      params,
    });
  }
}
