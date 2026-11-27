import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { AuthUser } from '@/database/entities/auth-user.entity.js';
import { PriceSnapshot } from '@/features/price-history/entities/price-snapshot.entity.js';
import { ProductStatus } from '@/features/products/enums/product-status.enum.js';

@Entity({ name: 'products' })
@Index(['userId'])
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'user_id' })
  userId: string;

  @ManyToOne(() => AuthUser, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: Relation<AuthUser>;

  @Column({ type: 'text' })
  url: string;

  @Column({ type: 'varchar', nullable: true })
  name: string | null;

  @Column({ type: 'text', name: 'image_url', nullable: true })
  imageUrl: string | null;

  @Column({ type: 'varchar', name: 'source_domain' })
  sourceDomain: string;

  @Column({ type: 'varchar', nullable: true })
  currency: string | null;

  @Column({ type: 'numeric', name: 'current_price', nullable: true })
  currentPrice: string | null;

  @Column({ type: 'numeric', name: 'target_price', nullable: true })
  targetPrice: string | null;

  @Column({ type: 'timestamptz', name: 'last_checked_at', nullable: true })
  lastCheckedAt: Date | null;

  @Column({ type: 'int', name: 'refresh_interval_hours', nullable: true })
  refreshIntervalHours: number | null;

  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status: ProductStatus;

  @Column({ type: 'text', name: 'last_error', nullable: true })
  lastError: string | null;

  @OneToMany(() => PriceSnapshot, (snapshot) => snapshot.product)
  snapshots: Relation<PriceSnapshot>[];

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
