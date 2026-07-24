/**
 * API Configuration
 * Centralized API endpoints and defaults
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const API_CONFIG = {
  BASE_URL,
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,

  // Endpoints
  ENDPOINTS: {
    // Auth
    AUTH_LOGIN: '/api/auth/login',
    AUTH_LOGOUT: '/api/auth/logout',
    AUTH_REGISTER: '/api/auth/register',
    AUTH_ME: '/api/auth/me',

    // Products
    PRODUCTS: '/api/products',
    PRODUCT_DETAIL: (id: string) => `/api/products/${id}`,

    // Orders
    ORDERS: '/api/orders',
    ORDER_DETAIL: (id: string) => `/api/orders/${id}`,

    // Cart
    CART: '/api/cart',
    CART_ADD: '/api/cart/add',
    CART_REMOVE: '/api/cart/remove',

    // Live Stream
    LIVE_STREAMS: '/api/live-stream',
    LIVE_STREAM_DETAIL: (id: string) => `/api/live-stream/${id}`,
    LIVE_STREAM_CHAT: (id: string) => `/api/live-stream/${id}/chat`,

    // Agora
    AGORA_TOKEN: '/api/agora/token',
  },

  // HTTP Headers
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  },
} as const;
