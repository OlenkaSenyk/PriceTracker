import type { Paginated } from '@/common/pagination/paginated.type.js';
import type { PaginationQueryDto } from '@/common/pagination/pagination-query.dto.js';

export async function paginate<T>(
  { page, pageSize }: PaginationQueryDto,
  load: (skip: number, take: number) => Promise<[T[], number]>,
): Promise<Paginated<T>> {
  const [items, total] = await load((page - 1) * pageSize, pageSize);
  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  if (page <= lastPage) {
    return { items, total, page, pageSize };
  }
  const [lastItems] = await load((lastPage - 1) * pageSize, pageSize);
  return { items: lastItems, total, page: lastPage, pageSize };
}
