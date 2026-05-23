import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ChatRequest, GenerateRequest } from '../types/ollama';

const OLLAMA_ENDPOINT = '/api/v1/ollama';
const OLLAMA_GENERATE_ENDPOINT = `${OLLAMA_ENDPOINT}/generate`;
const OLLAMA_CHAT_ENDPOINT = `${OLLAMA_ENDPOINT}/chat`;
const OLLAMA_CHAT_TOOLS_ENDPOINT = `${OLLAMA_ENDPOINT}/chat/tools`;
const OLLAMA_CHAT_TOOLS_DEFINITIONS_ENDPOINT = `${OLLAMA_CHAT_TOOLS_ENDPOINT}/definitions`;

export class OllamaClient {
  constructor(private readonly request: APIRequestContext) {}

  async getToolDefinitions(token: string): Promise<APIResponse> {
    return this.request.get(OLLAMA_CHAT_TOOLS_DEFINITIONS_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getToolDefinitionsWithoutAuth(): Promise<APIResponse> {
    return this.request.get(OLLAMA_CHAT_TOOLS_DEFINITIONS_ENDPOINT);
  }

  async generateText(generateRequest: GenerateRequest, token: string): Promise<APIResponse> {
    return this.request.post(OLLAMA_GENERATE_ENDPOINT, {
      data: generateRequest,
      headers: this.streamHeaders(token),
    });
  }

  async generateTextWithoutAuth(generateRequest: GenerateRequest): Promise<APIResponse> {
    return this.request.post(OLLAMA_GENERATE_ENDPOINT, {
      data: generateRequest,
      headers: this.streamHeaders(),
    });
  }

  async chat(chatRequest: ChatRequest, token: string): Promise<APIResponse> {
    return this.request.post(OLLAMA_CHAT_ENDPOINT, {
      data: chatRequest,
      headers: this.streamHeaders(token),
    });
  }

  async chatWithoutAuth(chatRequest: ChatRequest): Promise<APIResponse> {
    return this.request.post(OLLAMA_CHAT_ENDPOINT, {
      data: chatRequest,
      headers: this.streamHeaders(),
    });
  }

  async chatWithTools(chatRequest: ChatRequest, token: string): Promise<APIResponse> {
    return this.request.post(OLLAMA_CHAT_TOOLS_ENDPOINT, {
      data: chatRequest,
      headers: this.streamHeaders(token),
    });
  }

  async chatWithToolsWithoutAuth(chatRequest: ChatRequest): Promise<APIResponse> {
    return this.request.post(OLLAMA_CHAT_TOOLS_ENDPOINT, {
      data: chatRequest,
      headers: this.streamHeaders(),
    });
  }

  private streamHeaders(token?: string): Record<string, string> {
    return {
      Accept: 'text/event-stream',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json',
    };
  }
}
