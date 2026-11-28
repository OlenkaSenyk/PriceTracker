import type { Repository } from 'typeorm';
import { getFullName } from '@/features/auth/lib/get-full-name.js';
import type { UserProfile } from '@/features/users/entities/user-profile.entity.js';
import { UsersService } from '@/features/users/users.service.js';

describe('UsersService.getOrCreateProfile', () => {
  function setup(existing: Partial<UserProfile> | null) {
    const save = vi.fn(async (profile: UserProfile) => profile);
    const service = new UsersService({
      findOne: async () => existing,
      create: (data: Partial<UserProfile>) => ({ ...data }),
      save,
    } as unknown as Repository<UserProfile>);
    return { service, save };
  }

  it('creates a profile with the name from sign-up', async () => {
    const { service } = setup(null);

    await expect(service.getOrCreateProfile('user', 'Jane Doe')).resolves.toMatchObject({
      id: 'user',
      displayName: 'Jane Doe',
    });
  });

  it('fills in a missing name of an existing profile', async () => {
    const { service, save } = setup({ id: 'user', displayName: null });

    await service.getOrCreateProfile('user', 'Jane Doe');

    expect(save).toHaveBeenCalledWith({ id: 'user', displayName: 'Jane Doe' });
  });

  it('keeps the name the user has chosen', async () => {
    const { service, save } = setup({ id: 'user', displayName: 'Janey' });

    await expect(service.getOrCreateProfile('user', 'Jane Doe')).resolves.toMatchObject({
      displayName: 'Janey',
    });
    expect(save).not.toHaveBeenCalled();
  });

  it('does not bring back a name the user has cleared', async () => {
    const { service } = setup({ id: 'user', displayName: 'Janey' });
    const cleared = await service.updateProfile('user', { displayName: null });
    const { service: later, save } = setup(cleared);

    await later.getOrCreateProfile('user', 'Jane Doe');

    expect(cleared.displayName).toBe('');
    expect(save).not.toHaveBeenCalled();
  });

  it('ignores null for the values that cannot be empty', async () => {
    const { service } = setup({
      id: 'user',
      defaultCurrency: 'PLN',
      defaultRefreshIntervalHours: 6,
    });

    const profile = await service.updateProfile('user', {
      defaultCurrency: null as unknown as string,
      defaultRefreshIntervalHours: null as unknown as number,
    });

    expect(profile).toMatchObject({ defaultCurrency: 'PLN', defaultRefreshIntervalHours: 6 });
  });

  it('accepts only a non-empty text as the name', () => {
    expect(getFullName({ full_name: '  Jane  ' })).toBe('Jane');
    expect(getFullName({ full_name: '   ' })).toBeUndefined();
    expect(getFullName({ full_name: 42 })).toBeUndefined();
    expect(getFullName(undefined)).toBeUndefined();
  });
});
