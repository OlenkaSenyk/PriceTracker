export interface AddressPolicy {
  isAllowedAddress: (address: string) => boolean;
  isAllowedPort: (port: string) => boolean;
}

export interface FetchPageOptions {
  policy?: AddressPolicy;
  timeoutMs?: number;
  maxBytes?: number;
}
