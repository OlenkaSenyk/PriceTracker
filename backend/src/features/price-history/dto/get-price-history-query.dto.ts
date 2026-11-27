import { IsIn, IsOptional } from 'class-validator';
import { PRICE_HISTORY_RANGES } from '@/features/price-history/types/price-history-range.type.js';
import type { PriceHistoryRange } from '@/features/price-history/types/price-history-range.type.js';

export class GetPriceHistoryQueryDto {
  @IsOptional()
  @IsIn(PRICE_HISTORY_RANGES)
  range?: PriceHistoryRange;
}
