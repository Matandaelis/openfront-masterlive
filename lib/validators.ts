/**
 * Validation utility functions
 */

import { VALIDATION, AUTH_CONFIG } from '@/constants';
import { AUTH_CONFIG as AUTH } from '@/config';

export function validateEmail(email: string): boolean {
  return VALIDATION.EMAIL_REGEX.test(email);
}

export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (password.length < AUTH.PASSWORD.MIN_LENGTH) {
    errors.push(`Password must be at least ${AUTH.PASSWORD.MIN_LENGTH} characters`);
  }

  if (AUTH.PASSWORD.REQUIRE_UPPERCASE && !/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }

  if (AUTH.PASSWORD.REQUIRE_NUMBERS && !/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  if (AUTH.PASSWORD.REQUIRE_SPECIAL_CHARS && !/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return VALIDATION.URL_REGEX.test(url);
  }
}

export function validatePhoneNumber(phone: string): boolean {
  return VALIDATION.PHONE_REGEX.test(phone);
}

export function validateSlug(slug: string): boolean {
  return VALIDATION.SLUG_REGEX.test(slug);
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateForm<T extends Record<string, unknown>>(
  data: T,
  schema: Record<keyof T, (value: unknown) => string | null>
): ValidationResult {
  const errors: Record<string, string> = {};

  for (const [key, validator] of Object.entries(schema)) {
    const error = validator(data[key as keyof T]);
    if (error) {
      errors[key] = error;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
