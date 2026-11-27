import { fetchPage } from '@/features/scraping/lib/fetch-page.js';
import { GenericCheerioStrategy } from '@/features/scraping/strategies/generic-cheerio.strategy.js';

vi.mock('@/features/scraping/lib/fetch-page.js', () => ({ fetchPage: vi.fn() }));

describe('GenericCheerioStrategy', () => {
  const link = 'https://shop.test/phone-green/p1/';
  const offer = (price: number, availability = 'InStock') => ({
    '@type': 'Offer',
    price,
    priceCurrency: 'PLN',
    availability: `https://schema.org/${availability}`,
  });
  const variant = (
    color: string,
    offers: unknown,
    url = `https://shop.test/phone-${color}/p1/`,
  ) => ({
    '@type': 'Product',
    name: `Phone ${color}`,
    url,
    offers,
  });
  const group = (...hasVariant: unknown[]) => ({ '@type': 'ProductGroup', hasVariant });

  function scrape(data: unknown, url = link) {
    vi.mocked(fetchPage).mockResolvedValue(`
      <meta property="og:price:amount" content="999">
      <meta property="og:price:currency" content="PLN">
      <script type="application/ld+json">${JSON.stringify(data)}</script>
    `);
    return new GenericCheerioStrategy().scrape(url);
  }

  it('reads a plain product', async () => {
    await expect(scrape({ '@type': 'Product', offers: offer(1899) })).resolves.toMatchObject({
      price: 1899,
      currency: 'PLN',
    });
  });

  it('takes the variant behind the link, not the first one', async () => {
    const data = group(variant('white', offer(1500)), variant('green', offer(1695)));

    await expect(scrape(data)).resolves.toMatchObject({ price: 1695, name: 'Phone green' });
  });

  it('matches a variant by its query and ignores tracking parameters', async () => {
    const data = group(
      { offers: { ...offer(10), url: '/item?variant=1' } },
      { offers: { ...offer(20), url: '/item?variant=2' } },
    );

    await expect(
      scrape(data, 'https://www.shop.test/item/?utm_source=ad&variant=2'),
    ).resolves.toMatchObject({ price: 20 });
  });

  it('does not guess when no variant matches the link', async () => {
    const data = group(variant('white', offer(1)), variant('black', offer(2)));

    await expect(scrape(data)).resolves.toMatchObject({ price: 999 });
  });

  it.each(['OutOfStock', 'SoldOut', 'Discontinued'])(
    'reports a %s product instead of any price',
    async (availability) => {
      const data = group(
        variant('green', offer(1695, availability)),
        variant('white', offer(1500)),
      );

      await expect(scrape(data)).rejects.toThrow('Немає в наявності');
    },
  );

  it('skips unavailable offers when another one can be bought', async () => {
    const offers = [offer(100, 'OutOfStock'), offer(120)];

    await expect(scrape({ '@type': 'Product', offers })).resolves.toMatchObject({ price: 120 });
  });
});
