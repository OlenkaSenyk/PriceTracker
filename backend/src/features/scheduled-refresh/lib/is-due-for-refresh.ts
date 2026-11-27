const HOUR_MS = 60 * 60 * 1000;

const TOLERANCE_MS = HOUR_MS / 2;

export function isDueForRefresh(
  lastCheckedAt: Date | null,
  intervalHours: number,
  now: Date,
): boolean {
  if (!lastCheckedAt) {
    return true;
  }
  return now.getTime() - lastCheckedAt.getTime() >= intervalHours * HOUR_MS - TOLERANCE_MS;
}
