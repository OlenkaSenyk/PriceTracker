import { applyDecorators } from '@nestjs/common';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

const MAX_REFRESH_INTERVAL_HOURS = 24 * 7;

export const IsOptionalRefreshInterval = () =>
  applyDecorators(IsOptional(), IsInt(), Min(1), Max(MAX_REFRESH_INTERVAL_HOURS));
