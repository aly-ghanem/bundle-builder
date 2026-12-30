import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import sirv from 'sirv';
import { api } from './api.js';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const port = Number(process.env.PORT) || 3000;

if (!existsSync(dist)) {
  console.error('There is no build to serve. Run "npm run build" first.');
  process.exit(1);
}

const serveFiles = sirv(dist, {
  // The build writes a .br copy of each text file.
  brotli: true,
  setHeaders(res, path) {
    // Built assets have a hash in their name, so a cached copy is never out of date.
    if (path.startsWith('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
  },
});

createServer((req, res) => {
  void api(req, res, () =>
    serveFiles(req, res, () => {
      res.writeHead(404).end('Not found');
    }),
  );
}).listen(port, () => {
  console.log(`Bundle Builder is running at http://localhost:${port}`);
});
