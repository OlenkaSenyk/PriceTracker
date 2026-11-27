export type ProductStatus = 'active' | 'paused' | 'error';

export interface Product {
  id: string;
  userId: string;
  url: string;
  name: string | null;
  imageUrl: string | null;
  sourceDomain: string;
  currency: string | null;
  currentPrice: string | null;
  targetPrice: string | null;
  lastCheckedAt: string | null;
  refreshIntervalHours: number | null;
  status: ProductStatus;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}
