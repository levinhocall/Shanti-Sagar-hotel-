// Emit the first screen and essential visit links in the static Worker HTML.
// The interactive app replaces this shell when React starts.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';

const output = await mkdtemp(resolve('node_modules/.cover-'));
try {
  await build({
    configFile: false,
    publicDir: false,
    esbuild: { jsx: 'automatic' },
    logLevel: 'error',
    build: {
      ssr: 'src/DiningCover.tsx',
      outDir: output,
      rollupOptions: { output: { entryFileNames: 'cover.mjs' } },
    },
  });
  const { DiningCover } = await import(pathToFileURL(resolve(output, 'cover.mjs')).href);
  const html = await readFile('dist/index.html', 'utf8');
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Missing React mount point in production HTML');
  const cover = renderToStaticMarkup(createElement(DiningCover));
  await writeFile('dist/index.html', html.replace(root, () => '<div id="root">' + cover + '</div>'));
} finally {
  await rm(output, { recursive: true, force: true });
}
