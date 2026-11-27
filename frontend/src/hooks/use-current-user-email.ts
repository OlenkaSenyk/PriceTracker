import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useCurrentUserEmail() {
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    createClient()
      .auth.getUser()
      .then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  return email;
}
