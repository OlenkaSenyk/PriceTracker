import { Injectable } from '@nestjs/common';
import * as cheerio from 'cheerio';
import type {
  ScrapeResult,
  ScraperStrategy,
} from '@/features/scraping/types/scrape-result.type.js';

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const FETCH_TIMEOUT_MS = 15_000;

interface JsonLdOffer {
  price?: unknown;
  lowPrice?: unknown;
  priceCurrency?: unknown;
}

interface JsonLdProduct {
  '@type'?: unknown;
  '@graph'?: unknown;
  name?: unknown;
  image?: unknown;
  offers?: JsonLdOffer | JsonLdOffer[];
}

@Injectable()
export class GenericCheerioStrategy implements ScraperStrategy {
  async scrape(url: string): Promise<ScrapeResult> {
    const html = await this.fetchPage(url);
    const $ = cheerio.load(html);

    const fromJsonLd = this.extractFromJsonLd($);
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

  private async fetchPage(url: string): Promise<string> {
    try {
      const response = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch page: HTTP ${response.status}`);
      }
      return await response.text();
    } catch (error) {
      if (error instanceof Error && error.name === 'TimeoutError') {
        throw new Error(`Page did not respond within ${FETCH_TIMEOUT_MS / 1000} seconds`, {
          cause: error,
        });
      }
      throw error;
    }
  }

  private extractFromJsonLd($: cheerio.CheerioAPI): ScrapeResult | null {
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
        const found = this.findProductNode(candidate);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  private findProductNode(node: unknown): ScrapeResult | null {
    if (!node || typeof node !== 'object') {
      return null;
    }
    const obj = node as JsonLdProduct;
    const types = Array.isArray(obj['@type']) ? obj['@type'] : [obj['@type']];

    if (types.includes('Product')) {
      const offer = Array.isArray(obj.offers) ? obj.offers[0] : obj.offers;
      const price = offer?.price ?? offer?.lowPrice;
      const currency = offer?.priceCurrency;
      if (price != null && currency != null && !Number.isNaN(Number(price))) {
        const image = Array.isArray(obj.image) ? obj.image[0] : obj.image;
        return {
          price: Number(price),
          currency: String(currency),
          name: typeof obj.name === 'string' ? obj.name : undefined,
          imageUrl: typeof image === 'string' ? image : undefined,
        };
      }
    }

    if (Array.isArray(obj['@graph'])) {
      for (const child of obj['@graph']) {
        const found = this.findProductNode(child);
        if (found) {
          return found;
        }
      }
    }
    return null;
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
