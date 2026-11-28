import { IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { IsOptionalRefreshInterval } from '@/common/validation/is-refresh-interval.decorator.js';

export class UpdateUserProfileDto {
  @IsOptional()
  @IsNotEmpty()
  @MaxLength(255)
  displayName?: string | null;

  @IsOptional()
  @IsNotEmpty()
  @MaxLength(10)
  defaultCurrency?: string;

  @IsOptional()
  @IsNotEmpty()
  @MaxLength(100)
  timezone?: string | null;

  @IsOptionalRefreshInterval()
  defaultRefreshIntervalHours?: number;
}
