import { PageHeader } from '@/components/page-header';
import { AddAlertRuleDialog } from '@/features/alerts/components/add-alert-rule-dialog';
import { AlertRuleList } from '@/features/alerts/components/alert-rule-list';
import { TelegramNotice } from '@/features/alerts/components/telegram-notice';

export default function AlertsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Сповіщення"
        description="Правила, за якими можна дізнатись про зниження ціни"
        action={<AddAlertRuleDialog />}
      />
      <TelegramNotice />
      <AlertRuleList />
    </div>
  );
}
