// @vitest-environment node
import { createServer } from 'node:http';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { api } from './api.js';
import catalog from './catalog.json' with { type: 'json' };

const server = createServer((req, res) => {
  void api(req, res, () => res.end('outside the API'));
});
let origin = '';

beforeAll(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(undefined)));
  const address = server.address();
  if (address && typeof address === 'object') origin = `http://127.0.0.1:${address.port}`;
});

afterAll(() => {
  server.close();
});

it('serves the catalog as JSON', async () => {
  const response = await fetch(`${origin}/api/catalog?fresh`);
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toContain('application/json');
  expect(await response.json()).toEqual(catalog);
});

it('rejects other methods and unknown endpoints', async () => {
  const post = await fetch(`${origin}/api/catalog`, { method: 'POST' });
  expect(post.status).toBe(405);
  expect(post.headers.get('allow')).toBe('GET, HEAD');
  expect((await fetch(`${origin}/api/nope`)).status).toBe(404);
});

it('leaves everything else to the app', async () => {
  expect(await (await fetch(`${origin}/apiary`)).text()).toBe('outside the API');
});
