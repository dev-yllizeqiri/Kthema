
import { apiClient } from './client';
import type { User } from '../types';

interface LoginApiResponse {
  message: string;
  token: string;
  user: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: User['role'];
  };
}

export interface LoginResult {
  token: string;
  user: User;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
}

interface MessageResponse {
  message: string;
}

export async function register(
  data: RegisterRequest
): Promise<string> {
  const response = await apiClient.post<MessageResponse>(
    '/Auth/register',
    {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      phoneNumber: data.phoneNumber.trim(),
      password: data.password,
    }
  );

  return response.data.message;
}

export async function verifyEmail(token: string): Promise<string> {
  const response = await apiClient.get<MessageResponse>(
    '/Auth/verify-email',
    {
      params: { token },
    }
  );

  return response.data.message;
}

export async function login(
  email: string,
  password: string
): Promise<LoginResult> {
  const response = await apiClient.post<LoginApiResponse>(
    '/Auth/login',
    {
      email: email.trim(),
      password,
    }
  );

  const data = response.data;

  if (!data.token || !data.user) {
    throw new Error('Përgjigjja nga serveri nuk është valide.');
  }

  const user: User = {
    id: String(data.user.id),
    fullName: `${data.user.firstName} ${data.user.lastName}`.trim(),
    email: data.user.email,
    role: data.user.role,
  };

  return {
    token: data.token,
    user,
  };
}
