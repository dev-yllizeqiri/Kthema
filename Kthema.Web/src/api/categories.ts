import { apiClient } from './client';

export interface CategoryDto {
  id: number;
  name: string;
}

export async function getCategories(): Promise<CategoryDto[]> {
  const response = await apiClient.get<CategoryDto[]>('/Categories');
  return response.data;
}

export async function getCategoryById(id: number | string): Promise<CategoryDto> {
  const response = await apiClient.get<CategoryDto>(`/Categories/${id}`);
  return response.data;
}