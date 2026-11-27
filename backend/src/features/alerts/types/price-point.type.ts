export interface PreviousPrice {
  price: number | null;
  currency: string | null;
}

export interface CurrentPrice {
  price: number;
  currency: string;
}
