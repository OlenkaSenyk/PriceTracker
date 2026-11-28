import { ILike } from 'typeorm';
import { toSearchConditions } from '@/features/products/lib/to-search-conditions.js';

describe('toSearchConditions', () => {
  it('lists all products of the user without a search text', () => {
    expect(toSearchConditions('user', '   ')).toEqual([{ userId: 'user' }]);
  });

  it('searches every field only among the products of the user', () => {
    expect(toSearchConditions('user', ' lego ')).toEqual([
      { userId: 'user', name: ILike('%lego%') },
      { userId: 'user', url: ILike('%lego%') },
      { userId: 'user', sourceDomain: ILike('%lego%') },
    ]);
  });

  it('treats wildcard characters as plain text', () => {
    expect(toSearchConditions('user', '50%_\\')[0]).toEqual({
      userId: 'user',
      name: ILike('%50\\%\\_\\\\%'),
    });
  });
});
