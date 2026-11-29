export interface UpdateUserRequest {
  email: string;
  firstName?: string;
  lastName?: string;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  roles: string[];
  firstName: string;
  lastName: string;
}

export interface ChatSystemPromptResponse {
  chatSystemPrompt: string | null;
}

export interface ToolSystemPromptResponse {
  toolSystemPrompt: string | null;
}

export type ChatSystemPromptValidationErrorResponse = Partial<Record<keyof ChatSystemPromptResponse, string>>;

export type ToolSystemPromptValidationErrorResponse = Partial<Record<keyof ToolSystemPromptResponse, string>>;
