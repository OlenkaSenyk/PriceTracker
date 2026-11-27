const TRACKING_PARAM = /^(utm_.*|gclid|fbclid)$/;

function pageKey({ hostname, pathname, searchParams }: URL): string {
  const params = new URLSearchParams(
    [...searchParams].filter(([name]) => !TRACKING_PARAM.test(name)),
  );
  params.sort();
  return `${hostname.replace(/^www\./, '')}${pathname.replace(/\/+$/, '')}?${params}`;
}

export function isSamePage(candidate: string, pageUrl: string): boolean {
  if (!candidate || !URL.canParse(candidate, pageUrl)) {
    return false;
  }
  return pageKey(new URL(candidate, pageUrl)) === pageKey(new URL(pageUrl));
}
