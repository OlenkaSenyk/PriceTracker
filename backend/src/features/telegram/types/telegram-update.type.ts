export interface TelegramUpdate {
  update_id: number;
  message?: {
    text?: string;
    chat: { id: number; type: string };
  };
}

export interface TelegramResponse<T> {
  ok: boolean;
  result: T;
  description?: string;
}
