import type { OllamaToolDefinition } from '../types/ollama';

export const OLLAMA_MODEL = 'qwen3.5:2b';

export const OLLAMA_GENERATE_PROMPT = 'Provide a motivational quote';
export const OLLAMA_GENERATE_RESPONSE = 'Keep shipping mock services — momentum beats perfection.';

export const OLLAMA_CHAT_STATUS_PROMPT = 'Give me a quick status update on the Ollama mock';
export const OLLAMA_CHAT_STATUS_RESPONSE =
  'The Ollama mock is up on port 11434, defaults to qwen3.5:2b, and streams deterministic responses so backend/frontend teams can skip the heavy container during the local profile.';

export const OLLAMA_BEAUTY_PROMPT = 'What Beauty products do we have available?';
export const OLLAMA_BEAUTY_RESPONSE =
  'The beauty shelf currently offers: Hydrating Face Serum and Velvet Matte Lipstick. Let me know if you want pricing for either product.';

export const listProductsTool: OllamaToolDefinition = {
  type: 'function',
  function: {
    name: 'list_products',
    description: 'Return product list',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Category filter',
        },
      },
    },
  },
};
