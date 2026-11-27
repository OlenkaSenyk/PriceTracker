export interface JsonLdOffer {
  price?: unknown;
  lowPrice?: unknown;
  priceCurrency?: unknown;
  availability?: unknown;
  url?: unknown;
}

export interface JsonLdProduct {
  '@type'?: unknown;
  '@graph'?: unknown;
  name?: unknown;
  image?: unknown;
  url?: unknown;
  offers?: JsonLdOffer | JsonLdOffer[];
  hasVariant?: JsonLdProduct | JsonLdProduct[];
}
