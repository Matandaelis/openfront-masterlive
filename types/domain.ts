/**
 * Shared domain types used across the application
 * Feature-specific types should live in features/*/types
 */

export interface User {
  id: string;
  email: string;
  name?: string;
  role?: 'admin' | 'member' | 'customer';
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  description?: string;
  price: number;
  image?: string;
  categoryId?: string;
  storeId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  userId: string;
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  region?: string;
  currency?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Cart {
  id: string;
  userId?: string;
  sessionId?: string;
  items: CartItem[];
  total: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface LiveStream {
  id: string;
  title: string;
  description?: string;
  hostId: string;
  channelName: string;
  isActive: boolean;
  viewerCount: number;
  productIds?: string[];
  startedAt: Date;
  endedAt?: Date;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}
