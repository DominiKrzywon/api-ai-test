import type { LoginRequest } from '../types/auth';

export const validLoginCredentials: LoginRequest = {
  username: process.env.API_LOGIN_USERNAME ?? 'slaweczek',
  password: process.env.API_LOGIN_PASSWORD ?? 'slaweczek',
};
