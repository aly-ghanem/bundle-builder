import { readFile } from 'node:fs/promises';

const catalogFile = new URL('./catalog.json', import.meta.url);

/**
 * Handles every /api request. The dev server and the production server share it.
 *
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {() => void} next Called for requests outside /api.
 */
export async function api(req, res, next) {
  const path = (req.url ?? '').split('?')[0] ?? '';
  if (path !== '/api' && !path.startsWith('/api/')) return next();
  if (path !== '/api/catalog') return sendError(res, 404, 'Not found');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return sendError(res, 405, 'Method not allowed');
  }

  try {
    // Read on every request, so edits to the JSON show up without a restart.
    send(res, 200, await readFile(catalogFile, 'utf8'));
  } catch (error) {
    console.error('Could not read the catalog:', error);
    sendError(res, 500, 'The catalog is unavailable');
  }
}

/** @param {import('node:http').ServerResponse} res @param {number} status @param {string} error */
function sendError(res, status, error) {
  send(res, status, JSON.stringify({ error }));
}

/** @param {import('node:http').ServerResponse} res @param {number} status @param {string} body */
function send(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  res.end(body);
}
