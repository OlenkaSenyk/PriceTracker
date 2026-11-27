import { PageHeader } from '@/components/page-header';
import { DashboardOverview } from '@/features/dashboard/components/dashboard-overview';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Дашборд" description="Загальний огляд твоїх товарів" />
      <DashboardOverview />
    </div>
  );
}
