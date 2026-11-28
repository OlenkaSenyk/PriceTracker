import { useState } from 'react';

export function usePage(resetKey = '') {
  const [selected, setSelected] = useState({ page: 1, resetKey });
  const page = selected.resetKey === resetKey ? selected.page : 1;

  return [page, (next: number) => setSelected({ page: next, resetKey })] as const;
}
