import { PageHeader } from '@/components/page-header';
import { ProfileSettingsForm } from '@/features/settings/components/profile-settings-form';
import { TelegramCard } from '@/features/settings/components/telegram-card';

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Налаштування" description="Твій профіль і параметри за замовчуванням" />
      <div className="flex max-w-lg flex-col gap-6">
        <ProfileSettingsForm />
        <TelegramCard />
      </div>
    </div>
  );
}
