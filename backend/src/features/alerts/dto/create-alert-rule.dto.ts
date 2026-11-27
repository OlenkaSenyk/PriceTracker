import { IsEnum, IsOptional, IsPositive } from 'class-validator';
import { AlertChannel } from '@/features/alerts/enums/alert-channel.enum.js';
import { AlertRuleType } from '@/features/alerts/enums/alert-rule-type.enum.js';

export class CreateAlertRuleDto {
  @IsEnum(AlertRuleType)
  ruleType: AlertRuleType;

  @IsOptional()
  @IsPositive()
  thresholdValue?: number;

  @IsOptional()
  @IsEnum(AlertChannel)
  channel?: AlertChannel;
}
