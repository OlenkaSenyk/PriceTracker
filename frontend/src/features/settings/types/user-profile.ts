export interface UserProfile {
  id: string;
  displayName: string | null;
  defaultCurrency: string;
  timezone: string | null;
  defaultRefreshIntervalHours: number;
  createdAt: string;
  updatedAt: string;
}
