# Architecture Improvements Implementation Guide

## Overview

This document describes the architectural improvements made to organize code, improve maintainability, and establish clear patterns for development.

## New Directory Structure

### `/hooks` - Shared Custom Hooks
Centralized location for React hooks used across features.

**Files:**
- `useAuth.ts` - Authentication state and logout
- `useFetch.ts` - Generic data fetching with error handling
- `useLocalStorage.ts` - Browser storage persistence
- `useMounted.ts` - Hydration mismatch prevention
- `usePrevious.ts` - Track previous prop/state values
- `useDebounce.ts` - Debounce values for optimization

**Usage Example:**
```tsx
import { useAuth, useFetch } from '@/hooks';

export function MyComponent() {
  const { user } = useAuth();
  const { data: products } = useFetch('/api/products');
  
  return <div>{products?.length} products for {user?.name}</div>;
}
```

### `/types` - Shared Type Definitions
Centralized TypeScript types for domain models and API contracts.

**Files:**
- `domain.ts` - Core business entities (User, Product, Order, Store, Cart, LiveStream)
- `api.ts` - API request/response types (ApiResponse, AgoraTokenResponse, etc.)

**Usage Example:**
```tsx
import { Product, Order, PaginatedResponse } from '@/types/domain';
import { ApiResponse } from '@/types/api';

async function fetchProducts(): Promise<ApiResponse<PaginatedResponse<Product>>> {
  // ...
}
```

### `/config` - Application Configuration
Feature-specific configuration organized by concern.

**Files:**
- `index.ts` - Central export point
- `api.ts` - API endpoints, timeouts, defaults
- `agora.ts` - Agora SDK settings
- `auth.ts` - Authentication policies

**Usage Example:**
```tsx
import { API_CONFIG, AGORA_CONFIG } from '@/config';

const tokenUrl = API_CONFIG.ENDPOINTS.AGORA_TOKEN;
const agoraAppId = AGORA_CONFIG.APP_ID;
```

### `/lib` - Shared Utility Functions
Pure utility functions organized by category.

**Files:**
- `index.ts` - Central exports
- `cn.ts` - Class name utilities
- `formatters.ts` - Date, time, currency formatting
- `validators.ts` - Email, password, URL validation
- `retry.ts` - Retry logic with exponential backoff
- `async.ts` - Debounce, throttle, delay, timeout
- `string.ts` - String manipulation (truncate, slug, capitalize)
- `math.ts` - Math helpers (clamp, percentage, discount calculation)

**Usage Example:**
```tsx
import {
  formatCurrency,
  validateEmail,
  retry,
  truncate,
  cn,
} from '@/lib';

const price = formatCurrency(10000, 'USD'); // "$100.00"
const valid = validateEmail('user@example.com'); // true
const desc = truncate(longText, 50); // "Long text..."

const classes = cn('px-4 py-2', isActive && 'bg-blue-500');
```

### `/constants.ts` - Application Constants
Centralized app-wide constants, enums, and lookup tables.

**Sections:**
- Supported countries and currencies
- Order and product status enums
- User roles
- Pagination defaults
- Validation regexes
- Feature flags
- Error and success messages

**Usage Example:**
```tsx
import {
  SUPPORTED_COUNTRIES,
  ORDER_STATUS_LABELS,
  VALIDATION,
  FEATURES,
} from '@/constants';

if (FEATURES.ENABLE_LIVE_SHOPPING) {
  // Show live shopping UI
}

const statusLabel = ORDER_STATUS_LABELS[order.status];
```

## Migration Guide

### For Feature Developers

1. **Use shared hooks instead of creating duplicates**
   ```tsx
   // Before (in features/storefront/hooks)
   function useProductData() { /* ... */ }
   
   // After
   import { useFetch } from '@/hooks';
   const { data: product } = useFetch(`/api/products/${id}`);
   ```

2. **Import types from centralized location**
   ```tsx
   // Before
   type Product = any; // or locally defined
   
   // After
   import { Product } from '@/types/domain';
   ```

3. **Use config exports**
   ```tsx
   // Before
   const apiUrl = process.env.NEXT_PUBLIC_API_URL;
   
   // After
   import { API_CONFIG } from '@/config';
   const tokenEndpoint = API_CONFIG.ENDPOINTS.AGORA_TOKEN;
   ```

4. **Use utility functions**
   ```tsx
   // Before
   price.toString(); // "10000"
   
   // After
   import { formatCurrency } from '@/lib';
   formatCurrency(10000, 'USD'); // "$100.00"
   ```

## Best Practices

### 1. Hook Development
- Keep hooks focused on a single concern
- Export both hook and types from hooks
- Place feature-specific hooks in `features/*/hooks`
- Use TypeScript for type safety

### 2. Type Management
- Use `domain.ts` for business models
- Use `api.ts` for API contracts
- Create feature-specific types in `features/*/types`
- Use discriminated unions for status types

### 3. Configuration
- Keep configs immutable (use `as const`)
- Use environment variables for secrets
- Document all config options
- Validate config at startup

### 4. Utilities
- Keep functions pure when possible
- Use descriptive names
- Add JSDoc comments
- Group related functions by file

### 5. Constants
- Use UPPER_SNAKE_CASE for constants
- Create lookup objects for enums
- Keep constants DRY
- Document non-obvious values

## Code Organization Example

### Feature Structure
```
/features/storefront/
├── components/           # UI components specific to storefront
│   ├── ProductCard.tsx
│   └── Cart.tsx
├── hooks/               # Storefront-specific hooks
│   ├── useCart.ts
│   └── useWishlist.ts
├── lib/                 # Storefront utilities
│   └── calculateTotal.ts
├── types/               # Storefront types
│   └── index.ts
├── screens/             # Page-level components
│   └── ProductPage.tsx
└── modules/             # Complex feature modules
    └── checkout/
```

### API Route Organization (Recommendation)
```
/app/api/
├── products/
│   ├── route.ts         # GET /api/products
│   └── [id]/route.ts    # GET /api/products/[id]
├── orders/
│   ├── route.ts         # POST /api/orders
│   └── [id]/route.ts    # GET /api/orders/[id]
└── agora/
    └── token/route.ts   # POST /api/agora/token
```

## Performance Considerations

### 1. Tree Shaking
- Utilities are modular, only import what you need
- Use named exports from `/lib` and `/hooks`

### 2. Bundle Size
- Config files are optional and tree-shakeable
- Constants are inlined by the compiler
- Hooks use only React hooks, no external deps

### 3. Caching
- Use `useFetch` for SWR capabilities
- Implement request deduplication in API handlers
- Cache domain lookups (countries, currencies)

## Future Improvements

1. **Add Storybook** - Document and test components
2. **Add E2E Tests** - Validate critical user flows
3. **Add API Documentation** - OpenAPI/Swagger spec
4. **Add Middleware** - Cross-cutting concerns (logging, monitoring)
5. **Add State Management** - Zustand/Redux for complex state
6. **Add Error Boundary** - Graceful error handling
7. **Add Analytics** - Track user behavior

## Troubleshooting

### Import Errors
- Check that files exist in correct locations
- Verify path aliases in `tsconfig.json`
- Clear `.next` folder if issues persist

### Type Errors
- Ensure types are properly exported from `/types`
- Check that generics are properly constrained
- Use `satisfies` keyword for type checking

### Configuration Issues
- Verify environment variables are set
- Check that config is immutable (`as const`)
- Log config values during startup

---

**Last Updated**: 2026-07-24
**Status**: Ready for Implementation
**Next Review**: After integrating with feature development
