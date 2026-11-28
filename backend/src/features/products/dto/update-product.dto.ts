import { IsEnum, IsNotEmpty, IsOptional, IsPositive, MaxLength } from 'class-validator';
import { IsOptionalRefreshInterval } from '@/common/validation/is-refresh-interval.decorator.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';

export class UpdateProductDto {
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(255)
  name?: string | null;

  @IsOptional()
  @IsPositive()
  targetPrice?: number | null;

  @IsOptionalRefreshInterval()
  refreshIntervalHours?: number | null;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;
}
