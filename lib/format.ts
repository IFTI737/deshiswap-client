const TIME_ZONE = 'Asia/Dhaka';

export const formatPrice = (amount: number): string => `৳${amount.toLocaleString('en-US')}`;

export const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'short', year: 'numeric' });

export const formatDateTime = (value: string): string =>
  new Date(value).toLocaleString('en-GB', {
    timeZone: TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

/** "2026-12" becomes "Dec" */
export const formatMonth = (month: string): string =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', month: 'short' });

/** Short order number for people. The full id is still used in links and search. */
export const shortId = (id: string): string => `#${id.slice(-8).toUpperCase()}`;

export const plural = (count: number, word: string): string => `${count.toLocaleString('en-US')} ${word}${count === 1 ? '' : 's'}`;

export const CONDITION_LABELS = {
  new: 'New',
  'like-new': 'Like new',
  used: 'Used',
  refurbished: 'Refurbished',
} as const;
