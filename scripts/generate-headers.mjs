#!/usr/bin/env node
/**
 * Generate host security configuration from `security/headers.config.mjs`.
 *
 * Usage:
 *   node scripts/generate-headers.mjs           # write files
 *   node scripts/generate-headers.mjs --check   # fail if files are stale
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import {
  REQUIRED_CSP_DIRECTIVES,
  GOOGLE_MAPS_FRAME_ORIGINS,
  renderCloudflareHeaders,
  renderVercelHeaders,
} from '../security/headers.config.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const headersPath = resolve(root, 'public/_headers');
const vercelPath = resolve(root, 'vercel.json');
const check = process.argv.includes('--check');

function assertCspContract(csp) {
  const directives = new Map(
    csp.split(';').map(part => {
      const [name, ...values] = part.trim().split(/\s+/);
      return [name, values];
    }),
  );
  for (const directive of REQUIRED_CSP_DIRECTIVES) {
    if (!directives.has(directive)) {
      throw new Error(`CSP is missing required directive "${directive}"`);
    }
  }
  const frameSrc = directives.get('frame-src') ?? [];
  for (const origin of GOOGLE_MAPS_FRAME_ORIGINS) {
    if (!frameSrc.includes(origin)) {
      throw new Error(`CSP frame-src is missing ${origin}`);
    }
  }
  if (frameSrc.includes('https:') || frameSrc.includes('*')) {
    throw new Error('CSP frame-src must not use wildcard origins');
  }
}

function withGeneratedHeaders(vercel) {
  const headers = renderVercelHeaders();
  return {
    ...vercel,
    headers: [{ source: '/(.*)', headers }],
  };
}

async function main() {
  const { CSP } = await import('../security/headers.config.mjs');
  assertCspContract(CSP);

  const expectedHeaders = renderCloudflareHeaders();
  const vercel = JSON.parse(await readFile(vercelPath, 'utf8'));
  const expectedVercel = `${JSON.stringify(withGeneratedHeaders(vercel), null, 2)}\n`;

  if (check) {
    const actualHeaders = await readFile(headersPath, 'utf8');
    const actualVercel = await readFile(vercelPath, 'utf8');
    const problems = [];
    if (actualHeaders !== expectedHeaders) problems.push('public/_headers is stale');
    if (actualVercel !== expectedVercel) problems.push('vercel.json headers are stale');
    if (problems.length) {
      console.error(problems.join('\n'));
      console.error('Run: npm run headers:generate');
      process.exitCode = 1;
      return;
    }
    console.log('Security headers are in sync with security/headers.config.mjs');
    return;
  }

  await writeFile(headersPath, expectedHeaders, 'utf8');
  await writeFile(vercelPath, expectedVercel, 'utf8');
  console.log('Wrote public/_headers and vercel.json from security/headers.config.mjs');
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
