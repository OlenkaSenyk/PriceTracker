import { toast } from 'sonner';

const SLOW_AFTER_MS = 5000;
const TOAST_ID = 'server-waking';

let slowRequests = 0;

export async function notifyIfSlow<T>(request: Promise<T>): Promise<T> {
  let isSlow = false;
  const timer = setTimeout(() => {
    isSlow = true;
    slowRequests += 1;
    toast.loading('Сервер прокидається, це може тривати до хвилини', { id: TOAST_ID });
  }, SLOW_AFTER_MS);

  try {
    return await request;
  } finally {
    clearTimeout(timer);
    if (isSlow) {
      slowRequests -= 1;
      if (slowRequests === 0) {
        toast.dismiss(TOAST_ID);
      }
    }
  }
}
