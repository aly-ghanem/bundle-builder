import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress } from 'node:zlib';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { api } from './server/api.js';

/** Runs the API inside the dev server, so one command starts everything. */
const devApi: Plugin = {
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use(api);
  },
};

const compress = promisify(brotliCompress);

/** Writes a compressed copy of each text file for the production server. */
const compressBuild: Plugin = {
  name: 'compress-build',
  apply: 'build',
  async writeBundle({ dir = 'dist' }) {
    const files = await readdir(dir, { recursive: true });
    await Promise.all(
      files
        .filter((file) => /\.(html|js|css|svg)$/.test(file))
        .map(async (file) => {
          const path = join(dir, file);
          await writeFile(path + '.br', await compress(await readFile(path)));
        }),
    );
  },
};

export default defineConfig({
  plugins: [react(), devApi, compressBuild],
  // Keep small images out of the script, so it stays quick to load.
  build: { assetsInlineLimit: 0 },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
