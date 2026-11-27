import { AuthBackground } from '@/features/auth/components/auth-background';
import { AuthNavbar } from '@/features/auth/components/auth-navbar';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-svh flex-col overflow-hidden bg-gradient-to-b from-white to-slate-50 dark:from-background dark:to-background">
      <AuthBackground />
      <AuthNavbar />
      <div className="relative z-10 flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-sm">{children}</div>
      </div>
    </div>
  );
}
