import { PaginationQueryDto } from '@/common/pagination/pagination-query.dto.js';
import { IsOptionalPriceHistoryRange } from '@/common/validation/is-price-history-range.decorator.js';
import type { PriceHistoryRange } from '@/features/price-history/types/price-history-range.type.js';

export class ListSnapshotsQueryDto extends PaginationQueryDto {
  @IsOptionalPriceHistoryRange()
  range?: PriceHistoryRange;
}
