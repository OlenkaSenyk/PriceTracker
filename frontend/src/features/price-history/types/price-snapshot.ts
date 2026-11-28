export interface PriceSnapshot {
  id: string;
  productId: string;
  price: string;
  currency: string;
  checkedAt: string;
}

export type ChartPoint = Pick<PriceSnapshot, 'id' | 'price' | 'checkedAt'>;

export type PriceHistoryRange = '24h' | '7d' | '30d' | 'all';
