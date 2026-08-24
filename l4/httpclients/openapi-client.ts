import type { APIRequestContext, APIResponse } from '@playwright/test';

const API_DOCS_ENDPOINT = '/v3/api-docs';
const SWAGGER_UI_ENDPOINT = '/swagger-ui/index.html';

export class OpenApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async getApiDocs(): Promise<APIResponse> {
    return this.request.get(API_DOCS_ENDPOINT);
  }

  async getSwaggerUi(): Promise<APIResponse> {
    return this.request.get(SWAGGER_UI_ENDPOINT);
  }
}
