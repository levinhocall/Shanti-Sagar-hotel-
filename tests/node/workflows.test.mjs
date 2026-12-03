import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { test } from 'node:test';

const workflows = new URL('../../.github/workflows/', import.meta.url);

async function readWorkflows() {
  const files = (await readdir(workflows)).filter(file => file.endsWith('.yml') || file.endsWith('.yaml'));
  return Promise.all(files.map(async file => [file, await readFile(new URL(file, workflows), 'utf8')]));
}

test('third-party actions are pinned to full commit SHAs', async () => {
  for (const [file, text] of await readWorkflows()) {
    for (const match of text.matchAll(/uses:\s*([^\s#]+)/g)) {
      const reference = match[1];
      if (reference.startsWith('./')) continue;
      assert.match(reference, /@[0-9a-f]{40}$/, `${file}: ${reference} is not SHA-pinned`);
    }
  }
});

test('no workflow pushes directly to main', async () => {
  for (const [file, text] of await readWorkflows()) {
    assert.doesNotMatch(text, /git push[^\n]*HEAD:main/, `${file} must open a pull request instead`);
    assert.doesNotMatch(text, /persist-credentials:\s*true/, `${file} must not persist credentials`);
  }
});

test('quality workflow is read-only and cancels duplicate runs', async () => {
  const text = await readFile(new URL('v3-ci.yml', workflows), 'utf8');
  assert.match(text, /permissions:\s*\n\s*contents:\s*read/);
  assert.match(text, /concurrency:/);
  assert.match(text, /cancel-in-progress:\s*true/);
});
