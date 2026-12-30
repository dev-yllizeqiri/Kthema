export type ItemType = 'LOST' | 'FOUND';

export type ItemStatus = 'OPEN' | 'CLAIMED' | 'RETURNED' | 'ARCHIVED';

export interface Item {
  id: string;
  title: string;
  description: string;
  type: ItemType;
  status: ItemStatus;
  category: string;
  location: string;
  dateOccurred: string;
  imageUrl?: string;
  organizationName?: string;
  createdAt: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: 'USER' | 'ORG_STAFF' | 'ADMIN';
  organizationId?: string;
}