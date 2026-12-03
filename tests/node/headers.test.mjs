import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { CSP, REQUIRED_CSP_DIRECTIVES, GOOGLE_MAPS_FRAME_ORIGINS } from '../../security/headers.config.mjs';

test('CSP allows the Google Maps frame without wildcards', () => {
  const directives = new Map(CSP.split(';').map(part => {
    const [name, ...values] = part.trim().split(/\s+/);
    return [name, values];
  }));
  for (const directive of REQUIRED_CSP_DIRECTIVES) assert.ok(directives.has(directive), `missing ${directive}`);
  const frameSrc = directives.get('frame-src');
  for (const origin of GOOGLE_MAPS_FRAME_ORIGINS) assert.ok(frameSrc.includes(origin), `missing ${origin}`);
  assert.ok(!frameSrc.includes('*') && !frameSrc.includes('https:'), 'frame-src must stay explicit');
});

test('Cloudflare and Vercel headers are generated from one source', async () => {
  const headers = await readFile(new URL('../../public/_headers', import.meta.url), 'utf8');
  const vercel = JSON.parse(await readFile(new URL('../../vercel.json', import.meta.url), 'utf8'));
  const vercelCsp = vercel.headers[0].headers.find(header => header.key === 'Content-Security-Policy').value;
  assert.equal(vercelCsp, CSP);
  assert.ok(headers.includes(`Content-Security-Policy: ${CSP}`));
  assert.match(headers, /frame-src https:\/\/www\.google\.com https:\/\/maps\.google\.com/);
});
