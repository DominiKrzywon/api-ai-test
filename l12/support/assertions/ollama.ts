import { expect, type APIResponse } from '@playwright/test';
import {
  OLLAMA_BEAUTY_RESPONSE,
  OLLAMA_CHAT_STATUS_RESPONSE,
  OLLAMA_GENERATE_RESPONSE,
  OLLAMA_MODEL,
} from '../ollama-test-data';
import { findDoneEvents, findFinalDoneEvent } from '../sse';
import type { ChatResponse, GenerateResponse, OllamaToolDefinition, ToolCall } from '../../types/ollama';
import { expectJsonResponse, expectNoStoreCaching } from './http';

export function expectSuccessfulToolDefinitionsResponse(response: APIResponse): void {
  expect(response.status()).toBe(200);
  expectJsonResponse(response);
  expectNoStoreCaching(response);
}

export function expectSupportedCatalogToolDefinitions(toolDefinitions: OllamaToolDefinition[]): void {
  expect(toolDefinitions.map((tool) => tool.function.name)).toEqual(['get_product_snapshot', 'list_products']);
  expect(toolDefinitions.every((tool) => tool.type === 'function')).toBe(true);
  expectProductSnapshotToolDefinition(toolDefinitions);
  expectListProductsToolDefinition(toolDefinitions);
}

export function expectGeneratedTextStream(events: GenerateResponse[]): void {
  expectCompletedStreamForModel(events);
  expect(findDoneEvents(events)).toHaveLength(1);
  expect(events.map((event) => event.response ?? '').join('')).toBe(OLLAMA_GENERATE_RESPONSE);
  expect(events.filter((event) => !event.done).every((event) => event.created_at)).toBe(true);
}

export function expectAssistantChatStream(events: ChatResponse[]): void {
  expectCompletedStreamForModel(events);
  expect(findDoneEvents(events)).toHaveLength(1);
  expect(events.map((event) => event.message?.content ?? '').join('')).toBe(OLLAMA_CHAT_STATUS_RESPONSE);
  expect(events.filter((event) => event.message?.content).every((event) => event.message?.role === 'assistant')).toBe(true);
}

export function expectToolChatStreamForBeautyProducts(events: ChatResponse[]): void {
  expectCompletedStreamForModel(events);
  expect(findDoneEvents(events).length).toBeGreaterThanOrEqual(1);
  expectListProductsToolCall(events);
  expectListProductsToolResult(events);
  expectFinalBeautyProductsAnswer(events);
}

function expectCompletedStreamForModel(events: Array<ChatResponse | GenerateResponse>): void {
  expect(events.length).toBeGreaterThan(1);
  expect(events.every((event) => event.model === OLLAMA_MODEL)).toBe(true);
  expect(findFinalDoneEvent(events)).toBe(events.at(-1));
}

function expectProductSnapshotToolDefinition(toolDefinitions: OllamaToolDefinition[]): void {
  expect(findToolDefinition(toolDefinitions, 'get_product_snapshot').function.parameters.properties).toEqual(
    expect.objectContaining({
      name: expect.objectContaining({ type: 'string' }),
      productId: expect.objectContaining({ type: 'integer' }),
    }),
  );
}

function expectListProductsToolDefinition(toolDefinitions: OllamaToolDefinition[]): void {
  expect(findToolDefinition(toolDefinitions, 'list_products').function.parameters.properties).toEqual(
    expect.objectContaining({
      category: expect.objectContaining({ type: 'string' }),
      inStockOnly: expect.objectContaining({ type: 'boolean' }),
      limit: expect.objectContaining({ type: 'integer' }),
      offset: expect.objectContaining({ type: 'integer' }),
    }),
  );
}

function expectListProductsToolCall(events: ChatResponse[]): void {
  const toolCall = findFirstToolCall(events);

  expect(toolCall.id).toMatch(/^toolcall-[0-9a-f-]+$/);
  expect(toolCall.function).toEqual({
    name: 'list_products',
    arguments: {
      category: 'beauty',
      inStockOnly: true,
      limit: 25,
    },
  });
}

function expectListProductsToolResult(events: ChatResponse[]): void {
  const toolResult = events.find((event) => event.message?.role === 'tool' && event.message.tool_name === 'list_products');

  expect(toolResult?.message?.content).toBeTruthy();
  expect(JSON.parse(toolResult?.message?.content ?? '{}')).toEqual(
    expect.objectContaining({
      page: expect.any(Number),
      products: expect.any(Array),
      size: expect.any(Number),
      total: expect.any(Number),
    }),
  );
}

function expectFinalBeautyProductsAnswer(events: ChatResponse[]): void {
  const answer = events.map((event) => (event.message?.role === 'assistant' ? event.message.content ?? '' : '')).join('');

  expect(answer).toBe(OLLAMA_BEAUTY_RESPONSE);
}

function findToolDefinition(toolDefinitions: OllamaToolDefinition[], name: string): OllamaToolDefinition {
  const toolDefinition = toolDefinitions.find((tool) => tool.function.name === name);

  expect(toolDefinition).toBeDefined();

  return toolDefinition as OllamaToolDefinition;
}

function findFirstToolCall(events: ChatResponse[]): ToolCall {
  const toolCall = events.flatMap((event) => event.message?.tool_calls ?? [])[0];

  expect(toolCall).toBeDefined();

  return toolCall;
}
