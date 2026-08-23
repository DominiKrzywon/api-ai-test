export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  mfaRequired: boolean;
  challengeToken: string | null;
  challengeExpiresAt: string | null;
}

export type LoginValidationErrorResponse = Partial<Record<keyof LoginRequest, string>>;

export interface ApiErrorResponse {
  message: string;
}
