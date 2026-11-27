import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Product } from '@/features/products/entities/product.entity.js';
import { AlertChannel } from '@/features/alerts/enums/alert-channel.enum.js';
import { AlertRuleType } from '@/features/alerts/enums/alert-rule-type.enum.js';

@Entity({ name: 'alert_rules' })
export class AlertRule {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Relation<Product>;

  @Column({ type: 'enum', enum: AlertRuleType, name: 'rule_type' })
  ruleType: AlertRuleType;

  @Column({ type: 'numeric', name: 'threshold_value', nullable: true })
  thresholdValue: string | null;

  @Column({ type: 'enum', enum: AlertChannel, default: AlertChannel.TELEGRAM })
  channel: AlertChannel;

  @Column({ type: 'boolean', default: true })
  enabled: boolean;

  @Column({ type: 'timestamptz', name: 'last_triggered_at', nullable: true })
  lastTriggeredAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
