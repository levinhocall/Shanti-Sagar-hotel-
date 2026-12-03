import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const root = fileURLToPath(new URL('../..', import.meta.url));

// The repository still ships legacy photographs that the V5 experience does not
// reference yet, so the gate fails on broken references (missing or empty
// files) rather than on unused ones. Run with `--strict` after archiving those
// assets to also enforce a one-to-one manifest.
test('every referenced image exists and is non-empty', () => {
  const result = spawnSync(process.execPath, ['scripts/validate-assets.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /Referenced images: \d+/);
  assert.doesNotMatch(result.stderr, /Missing:/);
  assert.doesNotMatch(result.stderr, /Empty files:/);
});
