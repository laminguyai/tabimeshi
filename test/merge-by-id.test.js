import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { mergeById } from '../src/merge-by-id.js';

test('custom cards replace the same id and entries without an id are dropped', () => {
  assert.deepEqual(
    mergeById(
      [
        { id: 'a', n: 1 },
        { id: 'b', n: 2 },
      ],
      [{ id: 'b', n: 9 }, { n: 3 }, null]
    ),
    [
      { id: 'a', n: 1 },
      { id: 'b', n: 9 },
    ]
  );
});

test('App.jsx merges katakana and phrases with one helper', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.equal((src.match(/new Map\(/g) || []).length, 0);
  assert.equal((src.match(/mergeById\(/g) || []).length, 2);
});
