const UNAVAILABLE = new Set(['OutOfStock', 'SoldOut', 'Discontinued']);

export function isUnavailable(availability: unknown): boolean {
  return typeof availability === 'string' && UNAVAILABLE.has(availability.split('/').at(-1) ?? '');
}
