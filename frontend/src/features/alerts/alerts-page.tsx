import { Info } from 'lucide-react';
import { PageHeader } from '@/components/page-header';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AddAlertRuleDialog } from '@/features/alerts/components/add-alert-rule-dialog';
import { AlertRuleList } from '@/features/alerts/components/alert-rule-list';

export default function AlertsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Сповіщення"
        description="Правила, за якими можна дізнатись про зниження ціни"
        action={<AddAlertRuleDialog />}
      />
      <Alert>
        <Info className="size-4" />
        <AlertDescription>
          Правила поки лише зберігаються — автоматична перевірка цін і надсилання сповіщень
          запрацюють, коли підключимо періодичний фоновий рефреш.
        </AlertDescription>
      </Alert>
      <AlertRuleList />
    </div>
  );
}
