import type { PriceSnapshot } from '@/features/price-history/entities/price-snapshot.entity.js';

export type ChartPoint = Pick<PriceSnapshot, 'id' | 'price' | 'checkedAt'>;
