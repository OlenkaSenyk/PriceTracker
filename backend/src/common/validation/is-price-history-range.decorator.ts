import { applyDecorators } from '@nestjs/common';
import { IsIn, IsOptional } from 'class-validator';
import { PRICE_HISTORY_RANGES } from '@/features/price-history/types/price-history-range.type.js';

export const IsOptionalPriceHistoryRange = () =>
  applyDecorators(IsOptional(), IsIn(PRICE_HISTORY_RANGES));
