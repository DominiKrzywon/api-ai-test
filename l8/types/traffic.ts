export interface TrafficInfoResponse {
  webSocketEndpoint: string;
  topic: string;
  description: string;
}

export interface TrafficLogsResponse {
  content: TrafficLogEntry[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
}

export interface TrafficLogsValidationErrorResponse {
  error: string;
}

export interface TrafficLogEntry {
  correlationId: string;
  timestamp: string;
  clientSessionId: string | null;
  method: string;
  path: string;
  queryString: string | null;
  status: number;
  durationMs: number;
  requestHeaders: unknown;
  requestContentType: string | null;
  requestBody: unknown;
  requestBodyTruncated: boolean;
  requestBodyOriginalLength: number;
  requestBodyStoredLength: number;
  responseHeaders: unknown;
  responseContentType: string | null;
  responseBody: unknown;
  responseBodyTruncated: boolean;
  responseBodyOriginalLength: number;
  responseBodyStoredLength: number;
}
