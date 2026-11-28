import { paginate } from '@/common/pagination/paginate.js';

describe('paginate', () => {
  const rows = Array.from({ length: 23 }, (_, index) => index + 1);
  const load = async (skip: number, take: number): Promise<[number[], number]> => [
    rows.slice(skip, skip + take),
    rows.length,
  ];

  it('returns the requested page with the total', async () => {
    await expect(paginate({ page: 2, pageSize: 10 }, load)).resolves.toEqual({
      items: rows.slice(10, 20),
      total: 23,
      page: 2,
      pageSize: 10,
    });
  });

  it('returns the last page when the requested one no longer exists', async () => {
    await expect(paginate({ page: 9, pageSize: 10 }, load)).resolves.toMatchObject({
      items: [21, 22, 23],
      page: 3,
    });
  });

  it('stays on the first page of an empty list', async () => {
    await expect(paginate({ page: 4, pageSize: 10 }, async () => [[], 0])).resolves.toEqual({
      items: [],
      total: 0,
      page: 1,
      pageSize: 10,
    });
  });
});
