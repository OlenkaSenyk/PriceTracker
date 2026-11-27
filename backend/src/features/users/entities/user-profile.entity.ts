import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { AuthUser } from '@/database/entities/auth-user.entity.js';
import { DEFAULT_REFRESH_INTERVAL_HOURS } from '@/features/users/constants/default-refresh-interval.js';

@Entity({ name: 'user_profiles' })
export class UserProfile {
  @PrimaryColumn('uuid')
  id: string;

  @OneToOne(() => AuthUser, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'id' })
  user: Relation<AuthUser>;

  @Column({ type: 'varchar', name: 'display_name', nullable: true })
  displayName: string | null;

  @Column({ type: 'varchar', name: 'default_currency', default: 'USD' })
  defaultCurrency: string;

  @Column({ type: 'varchar', nullable: true })
  timezone: string | null;

  @Column({
    type: 'int',
    name: 'default_refresh_interval_hours',
    default: DEFAULT_REFRESH_INTERVAL_HOURS,
  })
  defaultRefreshIntervalHours: number;

  @Column({ type: 'varchar', name: 'telegram_chat_id', nullable: true })
  telegramChatId: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
