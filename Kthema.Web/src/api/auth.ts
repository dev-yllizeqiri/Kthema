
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

export async function login(
    email: string,
    password: string
): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>(
        '/Auth/login',
        {
            email,
            password,
        }
    );

    return response.data;
}
