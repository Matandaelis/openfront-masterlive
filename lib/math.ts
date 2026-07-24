/**
 * Math utility functions
 */

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function round(value: number, decimals: number = 0): number {
  return Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function percentage(value: number, total: number): number {
  return (value / total) * 100;
}

export function calculateDiscount(originalPrice: number, discountPercent: number): number {
  return round(originalPrice * (1 - discountPercent / 100), 2);
}

export function calculateTax(amount: number, taxRate: number): number {
  return round(amount * (taxRate / 100), 2);
}
