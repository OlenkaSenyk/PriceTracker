const LOCALE = 'uk-UA';

export function formatPrice(amount: string | number | null, currency: string | null): string {
  if (amount === null || amount === '') return '—';
  const value = Number(amount);
  if (!currency) return value.toString();
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency }).format(value);
}

export function formatAxisPrice(value: number): string {
  return new Intl.NumberFormat(LOCALE, {
    notation: Math.abs(value) >= 100_000 ? 'compact' : 'standard',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(value: string | null): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
}

export function formatCompactDateTime(value: string): string {
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeStyle: 'short' }).format(
    new Date(value),
  );
}

export function formatShortDate(value: string): string {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short' }).format(
    new Date(value),
  );
}
