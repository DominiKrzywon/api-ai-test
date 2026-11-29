import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { UpdateUserRequest } from '../types/users';

const USERS_ME_ENDPOINT = '/api/v1/users/me';
const USERS_ENDPOINT = '/api/v1/users';
const CHAT_SYSTEM_PROMPT_ENDPOINT = '/api/v1/users/chat-system-prompt';
const TOOL_SYSTEM_PROMPT_ENDPOINT = '/api/v1/users/tool-system-prompt';

export class UsersClient {
  constructor(private readonly request: APIRequestContext) {}

  async getMe(token: string): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getMeWithInvalidToken(): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT, {
      headers: {
        Authorization: 'Bearer invalid.invalid.invalid',
      },
    });
  }

  async getMeWithoutAuth(): Promise<APIResponse> {
    return this.request.get(USERS_ME_ENDPOINT);
  }

  async getUsers(token: string): Promise<APIResponse> {
    return this.request.get(USERS_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getUsersWithoutAuth(): Promise<APIResponse> {
    return this.request.get(USERS_ENDPOINT);
  }

  async getUser(username: string, token: string): Promise<APIResponse> {
    return this.request.get(`${USERS_ENDPOINT}/${username}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getUserWithoutAuth(username: string): Promise<APIResponse> {
    return this.request.get(`${USERS_ENDPOINT}/${username}`);
  }

  async updateUser(username: string, data: UpdateUserRequest, token: string): Promise<APIResponse> {
    return this.request.put(`${USERS_ENDPOINT}/${username}`, {
      data,
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async deleteUser(username: string, token: string): Promise<APIResponse> {
    return this.request.delete(`${USERS_ENDPOINT}/${username}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getChatSystemPrompt(token: string): Promise<APIResponse> {
    return this.request.get(CHAT_SYSTEM_PROMPT_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getChatSystemPromptWithoutAuth(): Promise<APIResponse> {
    return this.request.get(CHAT_SYSTEM_PROMPT_ENDPOINT);
  }

  async updateChatSystemPrompt(chatSystemPrompt: string, token: string): Promise<APIResponse> {
    return this.request.put(CHAT_SYSTEM_PROMPT_ENDPOINT, {
      data: {
        chatSystemPrompt,
      },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async updateChatSystemPromptWithoutAuth(chatSystemPrompt: string): Promise<APIResponse> {
    return this.request.put(CHAT_SYSTEM_PROMPT_ENDPOINT, {
      data: {
        chatSystemPrompt,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async getToolSystemPrompt(token: string): Promise<APIResponse> {
    return this.request.get(TOOL_SYSTEM_PROMPT_ENDPOINT, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getToolSystemPromptWithoutAuth(): Promise<APIResponse> {
    return this.request.get(TOOL_SYSTEM_PROMPT_ENDPOINT);
  }

  async updateToolSystemPrompt(toolSystemPrompt: string, token: string): Promise<APIResponse> {
    return this.request.put(TOOL_SYSTEM_PROMPT_ENDPOINT, {
      data: {
        toolSystemPrompt,
      },
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async updateToolSystemPromptWithoutAuth(toolSystemPrompt: string): Promise<APIResponse> {
    return this.request.put(TOOL_SYSTEM_PROMPT_ENDPOINT, {
      data: {
        toolSystemPrompt,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async forgetUser(username: string, token: string): Promise<APIResponse> {
    return this.request.delete(`${USERS_ENDPOINT}/${username}/right-to-be-forgotten`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
