import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { assertBackup } from '../src/backup.js';

test('a restored day is an integer from 1 through 90', () => {
  assert.equal(assertBackup({ currentDay: 1 }).currentDay, 1);
  assert.equal(assertBackup({ currentDay: 90 }).currentDay, 90);
  for (const currentDay of [NaN, Infinity, -Infinity, 0, 91, 1.5, '3']) {
    assert.throws(() => assertBackup({ currentDay }), /Invalid/, String(currentDay));
  }
  assert.throws(() => assertBackup(null), /Invalid/);
  assert.throws(() => assertBackup([]), /Invalid/);
});

test('import no longer treats every number, including NaN, as a day', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.doesNotMatch(src, /typeof data\.currentDay !== 'number'/);
  assert.match(src, /assertBackup\(/);
});
