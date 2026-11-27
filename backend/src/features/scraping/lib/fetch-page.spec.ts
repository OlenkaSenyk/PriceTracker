import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { gzipSync } from 'node:zlib';
import { fetchPage } from '@/features/scraping/lib/fetch-page.js';
import { isPublicAddress } from '@/features/scraping/lib/is-public-address.js';

describe('fetchPage', () => {
  let server: Server;
  let base: string;

  const allowTestServer = {
    isAllowedAddress: (address: string) => address === '127.0.0.1' || isPublicAddress(address),
    isAllowedPort: () => true,
  };
  const load = (path: string, options = {}) =>
    fetchPage(base + path, { policy: allowTestServer, ...options });

  beforeAll(async () => {
    const redirects: Record<string, string> = {
      '/moved': '/page',
      '/to-private': 'http://10.0.0.1/',
      '/to-file': 'file:///etc/passwd',
      '/loop': '/loop',
    };
    server = createServer((request, response) => {
      const path = request.url ?? '';
      if (redirects[path]) {
        response.writeHead(302, { location: redirects[path] }).end();
      } else if (path === '/page') {
        response.writeHead(200, { 'content-encoding': 'gzip' }).end(gzipSync('<h1>Ціна</h1>'));
      } else if (path === '/missing') {
        response.writeHead(404).end();
      } else if (path === '/forbidden') {
        response.writeHead(403).end();
      } else if (path === '/half') {
        response.write('<html>');
      }
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(() => {
    server.closeAllConnections();
    server.close();
  });

  it('follows redirects and decompresses the page', async () => {
    await expect(load('/moved')).resolves.toBe('<h1>Ціна</h1>');
  });

  it('reports the HTTP status', async () => {
    await expect(load('/missing')).rejects.toThrow('HTTP 404');
  });

  it('says that the shop refuses the request', async () => {
    await expect(load('/forbidden')).rejects.toThrow('Магазин відхиляє запити з сервера');
  });

  it.each(['/to-private', '/to-file'])('checks every redirect: %s', async (path) => {
    await expect(load(path)).rejects.toThrow('not allowed');
  });

  it('stops endless redirects', async () => {
    await expect(load('/loop')).rejects.toThrow('Too many redirects');
  });

  it('limits the page size', async () => {
    await expect(load('/page', { maxBytes: 5 })).rejects.toThrow('too large');
  });

  it.each(['/silent', '/half'])('times out on %s', async (path) => {
    await expect(load(path, { timeoutMs: 200 })).rejects.toThrow('did not respond');
  });

  it.each([
    'http://127.0.0.1/',
    'http://2130706433/',
    'http://[::1]/',
    'http://localhost/',
    'http://169.254.169.254/latest/meta-data/',
    'http://example.com:8080/',
    'ftp://example.com/',
  ])('refuses %s by default', async (url) => {
    await expect(fetchPage(url)).rejects.toThrow('not allowed');
  });
});
