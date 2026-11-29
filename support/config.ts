import type { LoginRequest } from '../types/auth';

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const validLoginCredentials: LoginRequest = {
  username: requiredEnv('API_LOGIN_USERNAME'),
  password: requiredEnv('API_LOGIN_PASSWORD'),
};

export const validUserEmail: string = requiredEnv('API_USER_EMAIL');
