export interface GenerateRequest {
  model: string;
  prompt: string;
  options?: Record<string, unknown>;
  think?: boolean;
}

export interface GenerateResponse {
  model: string;
  response: string | null;
  thinking: string | null;
  done: boolean;
  context: number[] | null;
  created_at: string;
  total_duration: number | null;
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  options?: Record<string, unknown>;
  tools?: OllamaToolDefinition[];
  think?: boolean;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content?: string | null;
  thinking?: string | null;
  tool_calls?: ToolCall[];
  tool_name?: string | null;
  contentOrThinkingOrToolCallPresent?: boolean;
  toolNamePresentForToolRole?: boolean;
}

export interface ChatResponse {
  model: string;
  message: ChatMessage | null;
  done: boolean;
  created_at: string;
}

export interface OllamaToolDefinition {
  type: 'function';
  function: OllamaToolFunction;
}

export interface OllamaToolFunction {
  name: string;
  description?: string;
  parameters: OllamaToolParameters;
}

export interface OllamaToolParameters {
  type: 'object';
  properties: Record<string, OllamaToolSchemaProperty>;
  required?: string[];
  oneOf?: OllamaToolParametersRequirement[];
}

export interface OllamaToolSchemaProperty {
  type: string;
  description?: string;
  enum?: unknown[] | null;
}

export interface OllamaToolParametersRequirement {
  required: string[];
}

export interface ToolCall {
  id?: string;
  function: ToolCallFunction;
}

export interface ToolCallFunction {
  name: string;
  arguments?: Record<string, unknown>;
}

export type GenerateValidationErrorResponse = Partial<Record<keyof GenerateRequest, string>>;

export interface ChatValidationErrorResponse {
  messages?: string;
  'messages[0].contentOrThinkingOrToolCallPresent'?: string;
}

export interface OllamaToolValidationErrorResponse {
  error: string;
}
