import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UpdateUserProfileDto } from '@/features/users/dto/update-user-profile.dto.js';
import { UserProfile } from '@/features/users/entities/user-profile.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserProfile)
    private readonly userProfilesRepository: Repository<UserProfile>,
  ) {}

  async getOrCreateProfile(userId: string, fullName?: string): Promise<UserProfile> {
    const existing = await this.userProfilesRepository.findOne({
      where: { id: userId },
    });
    const missingName = !!fullName && (existing?.displayName ?? null) === null;
    if (existing && !missingName) {
      return existing;
    }
    const profile = existing ?? this.userProfilesRepository.create({ id: userId });
    if (missingName) {
      profile.displayName = fullName;
    }
    return this.userProfilesRepository.save(profile);
  }

  async findRefreshIntervals(userIds: string[]): Promise<Map<string, number>> {
    const profiles = await this.userProfilesRepository.find({ where: { id: In(userIds) } });
    return new Map(profiles.map((profile) => [profile.id, profile.defaultRefreshIntervalHours]));
  }

  async findTelegramChatId(userId: string): Promise<string | null> {
    const profile = await this.userProfilesRepository.findOne({ where: { id: userId } });
    return profile?.telegramChatId ?? null;
  }

  async setTelegramChatId(userId: string, chatId: string | null): Promise<UserProfile> {
    const profile = await this.getOrCreateProfile(userId);
    profile.telegramChatId = chatId;
    return this.userProfilesRepository.save(profile);
  }

  async updateProfile(userId: string, dto: UpdateUserProfileDto): Promise<UserProfile> {
    const profile = await this.getOrCreateProfile(userId);
    if (dto.displayName !== undefined) {
      profile.displayName = dto.displayName ?? '';
    }
    if (dto.defaultCurrency != null) {
      profile.defaultCurrency = dto.defaultCurrency;
    }
    if (dto.timezone !== undefined) {
      profile.timezone = dto.timezone;
    }
    if (dto.defaultRefreshIntervalHours != null) {
      profile.defaultRefreshIntervalHours = dto.defaultRefreshIntervalHours;
    }
    return this.userProfilesRepository.save(profile);
  }
}
