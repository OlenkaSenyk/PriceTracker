import { Injectable } from '@nestjs/common';
import * as cheerio from 'cheerio';
import { fetchPage } from '@/features/scraping/lib/fetch-page.js';
import { isSamePage } from '@/features/scraping/lib/is-same-page.js';
import { isUnavailable } from '@/features/scraping/lib/is-unavailable.js';
import type { JsonLdProduct } from '@/features/scraping/types/json-ld.type.js';
import type {
  ScrapeResult,
  ScraperStrategy,
} from '@/features/scraping/types/scrape-result.type.js';

const OUT_OF_STOCK_MESSAGE = 'Немає в наявності';

@Injectable()
export class GenericCheerioStrategy implements ScraperStrategy {
  async scrape(url: string): Promise<ScrapeResult> {
    const html = await fetchPage(url);
    const $ = cheerio.load(html);

    const fromJsonLd = this.extractFromJsonLd($, url);
    const fromOpenGraph = fromJsonLd ? null : this.extractFromOpenGraph($);
    const priceData = fromJsonLd ?? fromOpenGraph;

    if (!priceData) {
      throw new Error('Could not find a price on this page');
    }

    return {
      ...priceData,
      name: priceData.name ?? this.extractTitle($),
      imageUrl: priceData.imageUrl ?? this.extractImage($),
    };
  }

  private extractFromJsonLd($: cheerio.CheerioAPI, pageUrl: string): ScrapeResult | null {
    const scripts = $('script[type="application/ld+json"]').toArray();
    for (const script of scripts) {
      let parsed: unknown;
      try {
        parsed = JSON.parse($(script).contents().text());
      } catch {
        continue;
      }
      const candidates = Array.isArray(parsed) ? parsed : [parsed];
      for (const candidate of candidates) {
        const found = this.findProductNode(candidate, pageUrl);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  private findProductNode(node: unknown, pageUrl: string): ScrapeResult | null {
    if (!node || typeof node !== 'object') {
      return null;
    }
    const obj = node as JsonLdProduct;
    const types = Array.isArray(obj['@type']) ? obj['@type'] : [obj['@type']];

    if (types.includes('Product')) {
      const found = this.readProduct(obj);
      if (found) {
        return found;
      }
    }

    if (types.includes('ProductGroup')) {
      const variant = this.findVariant(obj, pageUrl);
      const found = variant ? this.readProduct(variant) : null;
      if (found) {
        return found;
      }
    }

    if (Array.isArray(obj['@graph'])) {
      for (const child of obj['@graph']) {
        const found = this.findProductNode(child, pageUrl);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  private findVariant(group: JsonLdProduct, pageUrl: string): JsonLdProduct | undefined {
    const variants = [group.hasVariant ?? []].flat();
    if (variants.length === 1) {
      return variants[0];
    }
    return variants.find((variant) => {
      const address = variant.url ?? [variant.offers ?? []].flat()[0]?.url;
      return typeof address === 'string' && isSamePage(address, pageUrl);
    });
  }

  private readProduct(product: JsonLdProduct): ScrapeResult | null {
    const offers = [product.offers ?? []].flat();
    if (offers.length === 0) {
      return null;
    }
    const offer = offers.find((item) => !isUnavailable(item.availability));
    if (!offer) {
      throw new Error(OUT_OF_STOCK_MESSAGE);
    }

    const price = offer.price ?? offer.lowPrice;
    const currency = offer.priceCurrency;
    if (price == null || currency == null || Number.isNaN(Number(price))) {
      return null;
    }
    const image = Array.isArray(product.image) ? product.image[0] : product.image;
    return {
      price: Number(price),
      currency: String(currency),
      name: typeof product.name === 'string' ? product.name : undefined,
      imageUrl: typeof image === 'string' ? image : undefined,
    };
  }

  private extractFromOpenGraph($: cheerio.CheerioAPI): ScrapeResult | null {
    const amount =
      $('meta[property="og:price:amount"]').attr('content') ??
      $('meta[property="product:price:amount"]').attr('content');
    const currency =
      $('meta[property="og:price:currency"]').attr('content') ??
      $('meta[property="product:price:currency"]').attr('content');

    if (amount && currency && !Number.isNaN(Number(amount))) {
      return { price: Number(amount), currency };
    }
    return null;
  }

  private extractTitle($: cheerio.CheerioAPI): string | undefined {
    return $('meta[property="og:title"]').attr('content') || $('title').text().trim() || undefined;
  }

  private extractImage($: cheerio.CheerioAPI): string | undefined {
    return $('meta[property="og:image"]').attr('content') || undefined;
  }
}
