export const MAX_CHART_POINTS = 200;

export function downsample<T extends { price: string }>(
  points: T[],
  maxPoints = MAX_CHART_POINTS,
): T[] {
  if (points.length <= maxPoints) {
    return points;
  }
  const inner = points.slice(1, -1);
  const bucketCount = Math.floor((maxPoints - 2) / 2);
  const bucketStart = (index: number) => Math.floor((index * inner.length) / bucketCount);

  const extremes = Array.from({ length: bucketCount }, (_, index) => {
    const bucket = inner.slice(bucketStart(index), bucketStart(index + 1));
    let lowest = bucket[0];
    let highest = bucket[0];
    for (const point of bucket) {
      if (Number(point.price) < Number(lowest.price)) lowest = point;
      if (Number(point.price) > Number(highest.price)) highest = point;
    }
    return bucket.filter((point) => point === lowest || point === highest);
  });

  return [points[0], ...extremes.flat(), points[points.length - 1]];
}
