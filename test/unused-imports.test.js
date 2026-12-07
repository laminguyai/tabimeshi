import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const oxlint = resolve('node_modules/.bin/oxlint');
const config = resolve('.oxlintrc.json');

function lint(file) {
  return spawnSync(oxlint, ['-c', config, file], { encoding: 'utf8' });
}

test('an unused import fails lint and the message says to remove it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tabimeshi-unused-'));
  const file = join(dir, 'weed.js');
  writeFileSync(file, "import { Globe } from './icons.js';\nexport const icons = {};\n");
  const result = lint(file);
  assert.notEqual(result.status, 0);
  assert.match(`${result.stdout}${result.stderr}`, /Globe/);
  assert.match(`${result.stdout}${result.stderr}`, /Consider removing this import/);
});

test('App.jsx has no unused imports', () => {
  const result = lint(resolve('src/App.jsx'));
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
});
