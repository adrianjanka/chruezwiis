/**
 * Date utilities for daily puzzle generation
 */

/**
 * Get current date in YYYYMMDD format
 */
export function getCurrentDateKey(): string {
  const now = new Date();
  return formatDateKey(now);
}

/**
 * Format a Date object to YYYYMMDD string
 */
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Parse YYYYMMDD string to Date object
 */
export function parseDateKey(dateKey: string): Date {
  const year = parseInt(dateKey.substring(0, 4), 10);
  const month = parseInt(dateKey.substring(4, 6), 10) - 1;
  const day = parseInt(dateKey.substring(6, 8), 10);
  return new Date(year, month, day);
}

/**
 * Get date seed for deterministic random generation
 * Combines date and category into a single number
 */
export function getDateSeed(dateKey: string, category: string): number {
  const dateNum = parseInt(dateKey, 10);
  const categoryHash = category.split('').reduce((acc, char) => {
    return ((acc << 5) - acc) + char.charCodeAt(0);
  }, 0);
  return dateNum + categoryHash;
}

/**
 * Check if a date key is valid (YYYYMMDD format)
 */
export function isValidDateKey(dateKey: string): boolean {
  if (!/^\d{8}$/.test(dateKey)) return false;
  
  const date = parseDateKey(dateKey);
  return !isNaN(date.getTime());
}
