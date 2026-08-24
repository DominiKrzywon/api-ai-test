export interface LoginRequest {
  username: string;
  password: string;
}

export interface SignupRequest {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
}

export type LoginValidationErrorResponse = Partial<Record<keyof LoginRequest, string>>;

export type SignupValidationErrorResponse = Partial<Record<keyof SignupRequest, string>>;

export interface ApiErrorResponse {
  message: string;
}
