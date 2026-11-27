import { lookup } from 'node:dns';
import { request as httpRequest, type IncomingMessage } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isIP, type LookupFunction } from 'node:net';
import { pipeline, type Transform } from 'node:stream';
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib';
import { isPublicAddress } from '@/features/scraping/lib/is-public-address.js';
import type { AddressPolicy, FetchPageOptions } from '@/features/scraping/types/fetch-page.type.js';

const TIMEOUT_MS = 15_000;
const MAX_PAGE_BYTES = 10 * 1024 * 1024;
const MAX_REDIRECTS = 5;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const BLOCKED_MESSAGE = 'This address is not allowed';

const REQUEST_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  Accept: '*/*',
  'Accept-Language': '*',
  'Accept-Encoding': 'gzip, deflate, br',
};

const DECODERS = new Map<string, () => Transform>([
  ['gzip', createGunzip],
  ['x-gzip', createGunzip],
  ['deflate', createInflate],
  ['br', createBrotliDecompress],
]);

const PUBLIC_WEB: AddressPolicy = {
  isAllowedAddress: isPublicAddress,
  isAllowedPort: (port) => port === '',
};

export async function fetchPage(address: string, options: FetchPageOptions = {}): Promise<string> {
  const { policy = PUBLIC_WEB, timeoutMs = TIMEOUT_MS, maxBytes = MAX_PAGE_BYTES } = options;
  const signal = AbortSignal.timeout(timeoutMs);

  try {
    let url = new URL(address);
    for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
      assertAllowedUrl(url, policy);
      const response = await send(url, policy, signal);
      const status = response.statusCode ?? 0;
      const { location } = response.headers;

      if (REDIRECT_STATUSES.has(status) && location) {
        response.destroy();
        url = new URL(location, url);
        continue;
      }
      if (status < 200 || status >= 300) {
        response.destroy();
        throw new Error(`Failed to fetch page: HTTP ${status}`);
      }
      return await readBody(response, maxBytes);
    }
    throw new Error('Too many redirects');
  } catch (error) {
    if (signal.aborted) {
      throw new Error(`Page did not respond within ${timeoutMs / 1000} seconds`, { cause: error });
    }
    throw error;
  }
}

function assertAllowedUrl(url: URL, policy: AddressPolicy): void {
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const allowed =
    (url.protocol === 'http:' || url.protocol === 'https:') &&
    policy.isAllowedPort(url.port) &&
    (!isIP(host) || policy.isAllowedAddress(host));
  if (!allowed) {
    throw new Error(BLOCKED_MESSAGE);
  }
}

// Checks the addresses the socket will really connect to, so DNS cannot be switched in between.
function guardedLookup(policy: AddressPolicy): LookupFunction {
  return (hostname, options, callback) => {
    lookup(hostname, { ...options, all: true }, (error, addresses) => {
      if (error) {
        callback(error, []);
      } else if (!addresses.every(({ address }) => policy.isAllowedAddress(address))) {
        callback(new Error(BLOCKED_MESSAGE), []);
      } else if (options.all) {
        callback(null, addresses);
      } else {
        callback(null, addresses[0].address, addresses[0].family);
      }
    });
  };
}

function send(url: URL, policy: AddressPolicy, signal: AbortSignal): Promise<IncomingMessage> {
  const request = url.protocol === 'https:' ? httpsRequest : httpRequest;
  return new Promise((resolve, reject) => {
    request(
      url,
      { agent: false, headers: REQUEST_HEADERS, lookup: guardedLookup(policy), signal },
      resolve,
    )
      .on('error', reject)
      .end();
  });
}

async function readBody(response: IncomingMessage, maxBytes: number): Promise<string> {
  const decoder = DECODERS.get(response.headers['content-encoding'] ?? '')?.();
  const body = decoder ? pipeline(response, decoder, () => {}) : response;
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of body as AsyncIterable<Buffer>) {
    size += chunk.length;
    if (size > maxBytes) {
      response.destroy();
      throw new Error('Page is too large');
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}
