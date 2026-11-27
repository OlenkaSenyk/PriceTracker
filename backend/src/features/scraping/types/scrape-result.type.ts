export interface ScrapeResult {
  price: number;
  currency: string;
  name?: string;
  imageUrl?: string;
}

export interface ScraperStrategy {
  scrape(url: string): Promise<ScrapeResult>;
}
