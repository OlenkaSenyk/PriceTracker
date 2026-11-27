import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ScheduledRefreshModule } from '@/features/scheduled-refresh/scheduled-refresh.module.js';
import { ScheduledRefreshService } from '@/features/scheduled-refresh/scheduled-refresh.service.js';

const logger = new Logger('ScheduledRefresh');

async function run(): Promise<void> {
  const app = await NestFactory.createApplicationContext(ScheduledRefreshModule, {
    logger: ['log', 'warn', 'error'],
  });
  try {
    const summary = await app.get(ScheduledRefreshService).refreshDueProducts();
    logger.log(
      `Due: ${summary.due}, updated: ${summary.updated}, failed: ${summary.scrapeFailed}, ` +
        `skipped: ${summary.skipped}, crashed: ${summary.crashed}`,
    );
    if (summary.crashed > 0) {
      process.exitCode = 1;
    }
  } finally {
    await app.close();
  }
}

run().catch((error: unknown) => {
  logger.error(error instanceof Error ? error.name : 'unknown');
  process.exit(1);
});
