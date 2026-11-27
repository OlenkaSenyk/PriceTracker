import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '@/features/products/entities/product.entity.js';

@Entity({ name: 'price_snapshots' })
@Index(['productId', 'checkedAt'])
export class PriceSnapshot {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: string;

  @Column({ type: 'uuid', name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, (product) => product.snapshots, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @Column({ type: 'numeric' })
  price: string;

  @Column({ type: 'varchar' })
  currency: string;

  @CreateDateColumn({ type: 'timestamptz', name: 'checked_at' })
  checkedAt: Date;
}
