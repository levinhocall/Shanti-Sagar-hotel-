#!/usr/bin/env node
/**
 * Validate the public image manifest.
 *
 * - Every `/images/...` literal used by the app must exist on disk.
 * - Every deployed image must be referenced (or explicitly allow-listed).
 * - Dynamic references are declared here instead of being guessed from code.
 *
 * Usage:
 *   node scripts/validate-assets.mjs           # fail on missing, warn on unused
 *   node scripts/validate-assets.mjs --strict  # also fail on unused assets
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve, relative } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const imagesRoot = resolve(root, 'public/images');
const scanRoots = ['src', 'components', 'index.html', 'public/licenses'];
const strict = process.argv.includes('--strict');

/** Files referenced through template literals or runtime expressions. */
const DYNAMIC_REFERENCES = [
  /^\/images\/mascot\/(idle|curious|surprised|happy|approval|blink|eyes|pupils)\.webp$/,
  /^\/images\/v4\/table-(paneer|dal|rice|naan)\.webp$/,
];

/** Assets that are intentionally shipped without a code reference. */
const ALLOWED_UNREFERENCED = new Set([
  'images/README.md',
  'images/editorial/masala-dosa-1280.webp', // referenced by index.html preload + srcset
]);

const ASSET_PATTERN = /\/images\/[A-Za-z0-9_./-]+\.(?:webp|jpe?g|png|svg|avif)/g;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(path));
    else out.push(path);
  }
  return out;
}

async function sourceFiles() {
  const files = [];
  for (const target of scanRoots) {
    const path = resolve(root, target);
    const info = await stat(path).catch(() => null);
    if (!info) continue;
    if (info.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files.filter(file => /\.(?:[cm]?[jt]sx?|html|css|md)$/.test(file));
}

function collectReferences(text, into) {
  for (const match of text.matchAll(ASSET_PATTERN)) into.add(match[0]);
}

async function main() {
  const deployed = new Set((await walk(imagesRoot)).map(file => relative(resolve(root, 'public'), file).replaceAll('\\', '/')));
  const referenced = new Set();
  for (const file of await sourceFiles()) {
    const text = await readFile(file, 'utf8');
    collectReferences(text, referenced);
    for (const pattern of DYNAMIC_REFERENCES) {
      for (const asset of deployed) if (pattern.test(`/${asset}`)) referenced.add(`/${asset}`);
    }
  }

  const missing = [];
  for (const asset of referenced) {
    const relativePath = asset.replace(/^\//, '');
    if (!deployed.has(relativePath)) missing.push(asset);
  }

  const unused = [...deployed].filter(asset => !referenced.has(`/${asset}`) && !ALLOWED_UNREFERENCED.has(asset));
  const empty = [];
  for (const asset of referenced) {
    const path = resolve(root, 'public', asset.replace(/^\//, ''));
    const info = await stat(path).catch(() => null);
    if (info && info.size === 0) empty.push(asset);
  }

  console.log(`Referenced images: ${referenced.size}`);
  console.log(`Deployed images:   ${deployed.size}`);
  if (missing.length) console.error(`Missing:\n  ${missing.join('\n  ')}`);
  if (empty.length) console.error(`Empty files:\n  ${empty.join('\n  ')}`);
  if (unused.length) console.log(`Unreferenced (not deployed by the app):\n  ${unused.join('\n  ')}`);

  if (missing.length || empty.length || (strict && unused.length)) process.exitCode = 1;
  else if (!unused.length) console.log('Asset manifest is clean.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
