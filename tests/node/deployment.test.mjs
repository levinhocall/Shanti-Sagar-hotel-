import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

// The site is a demo until the owner authorises indexing. Both signals must
// agree: a crawler that ignores one still sees the other.
test('demo deployment keeps robots.txt and the meta tag out of search', async () => {
  const robots = await readFile(new URL('../../public/robots.txt', import.meta.url), 'utf8');
  const index = await readFile(new URL('../../index.html', import.meta.url), 'utf8');

  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Disallow: \/$/m);
  assert.doesNotMatch(robots, /^Allow: \/$/m);
  assert.doesNotMatch(robots, /^Sitemap:/m);
  assert.match(index, /<meta\s+name="robots"\s+content="noindex[^"]*"/);
});
