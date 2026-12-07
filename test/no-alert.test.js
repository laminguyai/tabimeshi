import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import test from 'node:test';

const oxlint = resolve('node_modules/.bin/oxlint');
const config = resolve('.oxlintrc.json');

test('window.confirm on the reset copy is rejected in favor of a custom UI', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tabimeshi-alert-'));
  const file = join(dir, 'reset.js');
  writeFileSync(
    file,
    "export function reset() {\n  if (window.confirm('確定清除全部紀錄？')) localStorage.removeItem('tabimeshi_app_v1');\n}\n"
  );
  const result = spawnSync(oxlint, ['-c', config, file], { encoding: 'utf8' });
  const output = `${result.stdout}${result.stderr}`;
  assert.notEqual(result.status, 0, output);
  assert.match(output, /no-alert/);
  assert.match(output, /Use a custom UI instead/);
});

test('the reset panel is not documented as a window.confirm workaround', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.doesNotMatch(src, /window\.confirm/);
  assert.doesNotMatch(src, /window\.alert/);
  assert.doesNotMatch(src, /window\.prompt/);
});
