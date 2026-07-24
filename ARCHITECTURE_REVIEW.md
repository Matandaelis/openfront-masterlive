# Codebase Architecture Review

## Current Structure Overview

### Positive Aspects ✓

1. **Well-Organized Feature-Based Architecture**
   - Clear separation: `/features` for business logic, `/app` for routing, `/components` for shared UI
   - Each feature (dashboard, storefront, keystone, platform) has its own directory
   - Consistent internal structure: `screens`, `components`, `hooks`, `lib`, `types`, `utils`

2. **Clear Routing Structure**
   - Next.js 16 App Router properly utilized with route groups `(storefront)`, `(admin)`, `(checkout)`
   - Dynamic segments for country code `[countryCode]` enables multi-region support
   - Modular API routes organized by domain (`/api/live-stream`, `/api/agora`, `/api/oauth`)

3. **Integrated Backend Systems**
   - Keystone CMS integration with dedicated models and queries
   - OAuth authentication system
   - Live streaming infrastructure with chat
   - Database integration (Prisma + Neon)

### Areas for Improvement 🔧

1. **Inconsistent Component Organization**
   - Some features use `screens/` (dashboard, storefront) while others don't
   - `/components` only has `/ui` (shadcn), but no shared domain components
   - Missing clear distinction between "layout components", "feature components", and "UI components"
   - **Recommendation**: Create `/components/shared` for cross-feature components

2. **Shallow Hooks Usage**
   - Found `/features/dashboard/hooks` but no hooks in other features (storefront, platform)
   - Custom hooks scattered or missing could be better centralized
   - **Recommendation**: Create `/hooks` directory at root for shared hooks, feature-specific hooks in `features/*/hooks`

3. **Type Safety Could Be Improved**
   - Each feature has `/types` but no central type definitions for shared domain models
   - TypeScript strict mode enablement unclear
   - **Recommendation**: Create `/types/domain.ts` for shared types (Product, Order, User, etc.)

4. **Utils Fragmentation**
   - Multiple `utils` directories: `features/*/utils`, `features/*/lib`
   - Unclear distinction between what goes in `utils` vs `lib`
   - **Recommendation**: Consolidate to `/lib` at root + feature-specific `/lib` when needed

5. **Missing Shared Constants & Config**
   - No central location for app constants (API endpoints, validation rules, UI constants)
   - Environment-specific config not clearly visible
   - **Recommendation**: Create `/constants.ts` and `/config` directory

6. **API Route Organization**
   - Live stream APIs separate from platform features
   - No clear versioning strategy
   - **Recommendation**: Consider API folder structure: `/api/v1/*` or route grouping by feature domain

7. **State Management Not Explicitly Shown**
   - Context providers in `/features/dashboard/providers` but unclear in other features
   - No visible state management layer
   - **Recommendation**: Document state management pattern and create `/stores` or `/contexts` if using context

## Recommended Directory Structure Improvements

```
/vercel/share/v0-project/
├── app/                          # Next.js routes
├── components/                   # Shared UI
│   ├── ui/                      # shadcn UI components
│   ├── shared/                  # Cross-feature components (NEW)
│   └── layout/                  # Layout wrapper components (NEW)
├── features/                    # Feature domains
│   ├── storefront/
│   ├── dashboard/
│   ├── platform/
│   └── integrations/
├── hooks/                       # Shared custom hooks (NEW)
├── lib/                         # Shared utilities & helpers (NEW)
├── types/                       # Shared type definitions (NEW)
├── constants.ts                 # App-wide constants (NEW)
├── config/                      # Configuration files (NEW)
│   ├── api.ts
│   ├── auth.ts
│   └── agora.ts
├── schema.prisma                # Database schema
└── middleware.ts/proxy.js       # Next.js middleware
```

## Specific Recommendations

### 1. Create Shared Hooks Directory
- Move common hooks to `/hooks`
- Keep feature-specific hooks in `features/*/hooks`
- Example hooks to extract: data fetching, form handling, auth

### 2. Establish Type System
- Create `/types/domain.ts` for Product, User, Order, Store types
- Create `/types/api.ts` for API response/request types
- Feature-specific types stay in `features/*/types`

### 3. Centralize Configuration
- Create `/config/api.ts` with API endpoints
- Create `/config/agora.ts` with Agora settings
- Create `/config/auth.ts` with authentication settings

### 4. Standardize Utils/Lib Usage
- **`/lib`**: Pure utility functions, helpers, validators
- **`/utils`**: Feature-specific utilities
- Move standalone utilities to `/lib`

### 5. API Route Consolidation
- Organize by domain: `/api/products/*`, `/api/orders/*`, `/api/auth/*`
- Consider versioning: `/api/v1/*`
- Add OpenAPI/Swagger documentation

### 6. Component Library Documentation
- Create `COMPONENTS.md` documenting available UI components
- Add Storybook or component showcase
- Document shadcn component customizations

## Performance Considerations

1. **Bundle Size**
   - Monitor imports from `/features` in client components
   - Use dynamic imports for heavy features

2. **Code Splitting**
   - Each route group should lazy-load its features
   - Consider feature flags for optional features

3. **Caching Strategy**
   - Implement SWR or React Query for data fetching
   - Use Prisma caching effectively

## Next Steps (Priority Order)

1. Create shared `/hooks` directory and migrate common patterns
2. Create `/types/domain.ts` and standardize type definitions
3. Create `/config` directory for app configuration
4. Document component library and add Storybook
5. Create middleware for cross-cutting concerns (logging, monitoring)
6. Add utility functions library organization

---

**Generated**: 2026-07-24
**Project Type**: Next.js 16 E-Commerce Platform (Openfront)
**Key Tech Stack**: Next.js, React 19, TypeScript, Prisma, Keystone CMS, Neon DB, Agora SDK
