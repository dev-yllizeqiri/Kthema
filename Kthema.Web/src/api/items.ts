import { apiClient } from './client';

export type ApiItemType = 'LOST' | 'FOUND' | 'Lost' | 'Found';

export interface ItemResponseDto {
  id: number;
  title: string;
  description: string;
  type: ApiItemType;
  categoryId: number;
  categoryName: string;
  location: string;
  createdAt: string;
  userId: number;
  publishedBy?: string | null;
}

export interface CreateItemPayload {
  title: string;
  description: string;
  type: ApiItemType;
  categoryId: number;
  location: string;
}

export interface UpdateItemPayload {
  title: string;
  description: string;
  type: ApiItemType;
  categoryId: number;
  location: string;
}

export async function getItems(): Promise<ItemResponseDto[]> {
  const response = await apiClient.get<ItemResponseDto[]>('/Items');
  return response.data;
}

export async function getItemById(id: number | string): Promise<ItemResponseDto> {
  const response = await apiClient.get<ItemResponseDto>(`/Items/${id}`);
  return response.data;
}

export async function createItem(payload: CreateItemPayload): Promise<ItemResponseDto> {
  const response = await apiClient.post<ItemResponseDto>('/Items', payload);
  return response.data;
}

export async function updateItem(
  id: number | string,
  payload: UpdateItemPayload
): Promise<void> {
  await apiClient.put(`/Items/${id}`, payload);
}

export async function deleteItem(id: number | string): Promise<void> {
  await apiClient.delete(`/Items/${id}`);
}