/**
 * Authentication Configuration
 * Settings for OAuth, sessions, and auth providers
 */

export const AUTH_CONFIG = {
  // Session Settings
  SESSION: {
    COOKIE_NAME: 'auth-token',
    COOKIE_SECURE: process.env.NODE_ENV === 'production',
    COOKIE_HTTP_ONLY: true,
    COOKIE_SAME_SITE: 'lax' as const,
    EXPIRE_DAYS: 7,
  },

  // OAuth Providers
  PROVIDERS: {
    GOOGLE: {
      CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
      ENABLED: !!process.env.GOOGLE_CLIENT_ID,
    },
    GITHUB: {
      CLIENT_ID: process.env.GITHUB_CLIENT_ID || '',
      ENABLED: !!process.env.GITHUB_CLIENT_ID,
    },
  },

  // Password Policy
  PASSWORD: {
    MIN_LENGTH: 8,
    REQUIRE_UPPERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: true,
  },

  // Email Verification
  EMAIL_VERIFICATION: {
    ENABLED: true,
    EXPIRE_HOURS: 24,
    RESEND_COOLDOWN_SECONDS: 60,
  },

  // Rate Limiting
  RATE_LIMITING: {
    LOGIN_ATTEMPTS: 5,
    LOGIN_TIMEOUT_MINUTES: 15,
    FORGOT_PASSWORD_ATTEMPTS: 3,
    FORGOT_PASSWORD_TIMEOUT_MINUTES: 5,
  },

  // Redirect URLs
  REDIRECT: {
    AFTER_LOGIN: '/dashboard',
    AFTER_LOGOUT: '/',
    AFTER_REGISTER: '/onboarding',
    AFTER_EMAIL_VERIFY: '/dashboard',
  },
} as const;
