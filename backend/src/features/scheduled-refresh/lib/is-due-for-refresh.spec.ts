import { isDueForRefresh } from '@/features/scheduled-refresh/lib/is-due-for-refresh.js';

describe('isDueForRefresh', () => {
  const now = new Date('2026-01-01T12:00:00Z');
  const minutesAgo = (minutes: number) => new Date(now.getTime() - minutes * 60 * 1000);

  it('is due when the product was never checked', () => {
    expect(isDueForRefresh(null, 4, now)).toBe(true);
  });

  it('is due once the interval has passed', () => {
    expect(isDueForRefresh(minutesAgo(5 * 60), 4, now)).toBe(true);
  });

  it('is due when the interval ends within half an hour', () => {
    expect(isDueForRefresh(minutesAgo(3 * 60 + 30), 4, now)).toBe(true);
  });

  it('is not due earlier than that', () => {
    expect(isDueForRefresh(minutesAgo(3 * 60 + 29), 4, now)).toBe(false);
  });
});
