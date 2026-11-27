import { IsNotEmpty, IsOptional, IsPositive, IsUrl, MaxLength } from 'class-validator';
import { IsOptionalRefreshInterval } from '@/common/validation/is-refresh-interval.decorator.js';

export class CreateProductDto {
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  url: string;

  @IsOptional()
  @IsNotEmpty()
  @MaxLength(255)
  name?: string;

  @IsOptional()
  @IsPositive()
  targetPrice?: number;

  @IsOptionalRefreshInterval()
  refreshIntervalHours?: number;
}
