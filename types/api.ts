/**
 * API request/response types
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface AuthTokenResponse {
  token: string;
  expiresIn: number;
  tokenType: string;
}

export interface AgoraTokenResponse {
  appId: string;
  channelName: string;
  token: string | null;
  uid: number;
  role: 'publisher' | 'subscriber';
}

export interface CreateOrderRequest {
  items: {
    productId: string;
    quantity: number;
  }[];
  shippingAddressId?: string;
  couponCode?: string;
}

export interface CreateOrderResponse {
  orderId: string;
  total: number;
  status: string;
}

export interface ListResponse<T> {
  items: T[];
  total: number;
  hasMore: boolean;
  cursor?: string;
}
