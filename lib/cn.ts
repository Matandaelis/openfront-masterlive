/**
 * Class name utility (already exists in util/cn, but re-exported here for consistency)
 * Import from lib/cn instead of lib/utils for centralized access
 */

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
