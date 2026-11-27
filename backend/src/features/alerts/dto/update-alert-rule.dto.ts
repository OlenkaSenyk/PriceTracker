import { IsBoolean, IsEnum, IsOptional, IsPositive } from 'class-validator';
import { AlertChannel } from '@/features/alerts/enums/alert-channel.enum.js';

export class UpdateAlertRuleDto {
  @IsOptional()
  @IsPositive()
  thresholdValue?: number;

  @IsOptional()
  @IsEnum(AlertChannel)
  channel?: AlertChannel;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
