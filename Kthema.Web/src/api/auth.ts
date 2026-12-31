import { apiClient } from './client';

export interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: 'USER' | 'ORG_STAFF' | 'ADMIN';
  };
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

export async function login(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await apiClient.post<LoginResponse>('/Auth/login', {
    email,
    password,
  });

  return response.data;
}

export async function register(payload: RegisterPayload): Promise<{ message?: string }> {
  const response = await apiClient.post<{ message?: string }>('/Auth/register', payload);
  return response.data;
}