import { PageHeader } from '@/components/page-header';
import { ProfileSettingsForm } from '@/features/settings/components/profile-settings-form';

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Налаштування" description="Твій профіль і параметри за замовчуванням" />
      <div className="max-w-lg">
        <ProfileSettingsForm />
      </div>
    </div>
  );
}
