import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseOptions } from '@/database/database-options.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...databaseOptions,
        url: configService.getOrThrow<string>('DATABASE_URL'),
        synchronize: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
