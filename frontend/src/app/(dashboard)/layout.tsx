import { Suspense } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Suspense>
          <AppHeader />
        </Suspense>
        <main className="mx-auto w-full max-w-5xl flex-1 p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
