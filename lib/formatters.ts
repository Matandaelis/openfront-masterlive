/**
 * Formatting utility functions
 */

import { CURRENCY_SYMBOLS } from '@/constants';

export function formatCurrency(
  amount: number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  const symbol = CURRENCY_SYMBOLS[currency] || currency;
  return `${symbol}${(amount / 100).toFixed(2)}`;
}

export function formatDate(date: Date | string, format: 'short' | 'long' = 'short'): string {
  const d = new Date(date);
  
  if (format === 'short') {
    return d.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: '2-digit',
    });
  }
  
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTime(date: Date | string, format: 'short' | 'long' = 'short'): string {
  return `${formatDate(date, format)} ${formatTime(date)}`;
}
