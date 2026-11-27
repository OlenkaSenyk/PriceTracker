import 'dotenv/config';
import { DataSource } from 'typeorm';
import { databaseOptions } from '@/database/database-options.js';

export default new DataSource({
  ...databaseOptions,
  url: process.env.DATABASE_URL,
  migrations: ['src/database/migrations/*.ts'],
});
