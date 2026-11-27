import type { DataSourceOptions } from 'typeorm';
import { AuthUser } from '@/database/entities/auth-user.entity.js';
import { AlertRule } from '@/features/alerts/entities/alert-rule.entity.js';
import { PriceSnapshot } from '@/features/price-history/entities/price-snapshot.entity.js';
import { Product } from '@/features/products/entities/product.entity.js';
import { UserProfile } from '@/features/users/entities/user-profile.entity.js';

// Shared by the app (database.module) and the migrations CLI (data-source).
export const databaseOptions = {
  type: 'postgres',
  entities: [AuthUser, Product, PriceSnapshot, UserProfile, AlertRule],
  ssl: { rejectUnauthorized: false },
} satisfies DataSourceOptions;
