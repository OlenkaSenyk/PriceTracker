import { downsample } from '@/features/price-history/lib/downsample.js';

describe('downsample', () => {
  const series = (length: number, priceAt = (index: number) => 100 + (index % 7)) =>
    Array.from({ length }, (_, index) => ({ index, price: String(priceAt(index)) }));

  it('keeps a short history as it is', () => {
    const points = series(200);

    expect(downsample(points)).toBe(points);
  });

  it('limits a long history and keeps its order and both ends', () => {
    const points = series(5000);

    const result = downsample(points);
    const indexes = result.map((point) => point.index);

    expect(result.length).toBeLessThanOrEqual(200);
    expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
    expect(new Set(indexes).size).toBe(indexes.length);
    expect(indexes[0]).toBe(0);
    expect(indexes.at(-1)).toBe(4999);
  });

  it('never loses a short price drop or spike', () => {
    const points = series(5000, (index) => (index === 1234 ? 1 : index === 4321 ? 999 : 100));

    const prices = downsample(points).map((point) => point.price);

    expect(prices).toContain('1');
    expect(prices).toContain('999');
  });

  it.each([201, 202, 399, 400, 401])('handles %i points', (length) => {
    const result = downsample(series(length));

    expect(result.length).toBeLessThanOrEqual(200);
    expect(result.every(Boolean)).toBe(true);
  });
});
