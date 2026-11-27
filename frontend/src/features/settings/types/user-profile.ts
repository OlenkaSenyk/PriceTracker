export interface UserProfile {
  id: string;
  displayName: string | null;
  defaultCurrency: string;
  timezone: string | null;
  defaultRefreshIntervalHours: number;
  telegramChatId: string | null;
  createdAt: string;
  updatedAt: string;
}
