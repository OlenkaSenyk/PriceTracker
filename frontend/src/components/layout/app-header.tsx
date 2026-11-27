'use client';

import { LogOut, Search } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useCurrentUserEmail } from '@/hooks/use-current-user-email';
import { createClient } from '@/lib/supabase/client';

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const email = useCurrentUserEmail();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(searchTimeout.current), []);

  function handleSearch(value: string) {
    setQuery(value);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (value) {
        params.set('q', value);
      } else {
        params.delete('q');
      }
      const suffix = params.toString();
      router.replace(suffix ? `${pathname}?${suffix}` : pathname);
    }, 300);
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/sign-in');
    router.refresh();
  }

  const initials = email ? email.slice(0, 2).toUpperCase() : '··';

  return (
    <header className="flex items-center gap-3 border-b px-4 py-3 md:gap-4">
      <SidebarTrigger className="size-10 md:size-7" />
      <div className="relative min-w-0 flex-1 md:max-w-sm">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Пошук товарів..."
          className="pl-8"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>
      <div className="hidden flex-1 md:block" />
      <DropdownMenu>
        <DropdownMenuTrigger className="rounded-full">
          <Avatar>
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="max-w-48 truncate text-xs font-normal text-muted-foreground">
              {email ?? '...'}
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSignOut}>
            <LogOut className="size-4" />
            Вийти
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
