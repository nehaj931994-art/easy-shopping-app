/**
 * Utility: Format a price in INR with the ₹ symbol and locale formatting.
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format a percentage value for display (e.g., "15%").
 */
export function formatPercentage(value: number): string {
  return `${value}%`;
}

/**
 * Format a date string to a human-readable Indian format (DD MMM YYYY).
 */
export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Calculate the discounted price given a base price and a promotion.
 */
export function calculateDiscountedPrice(
  basePrice: number,
  discountPercentage?: number,
  discountFlat?: number,
  maxCap?: number,
): number {
  let discount = 0;

  if (discountPercentage) {
    discount = (basePrice * discountPercentage) / 100;
  } else if (discountFlat) {
    discount = discountFlat;
  }

  if (maxCap && discount > maxCap) {
    discount = maxCap;
  }

  return Math.max(0, basePrice - discount);
}