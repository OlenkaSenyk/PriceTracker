import { IsEnum, IsNotEmpty, IsOptional, IsPositive, MaxLength } from 'class-validator';
import { IsOptionalRefreshInterval } from '@/common/validation/is-refresh-interval.decorator.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';

export class UpdateProductDto {
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsPositive()
  targetPrice?: number;

  @IsOptionalRefreshInterval()
  refreshIntervalHours?: number;

  @IsOptional()
  @IsEnum(ProductStatus)
  status?: ProductStatus;
}
