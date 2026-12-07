import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { findComments, stripComments } from '../scripts/comments.mjs';

test('a banner and a restating comment come off without taking the code', () => {
  const source = [
    '// ============================================================================',
    "const STORAGE_KEY = 'tabimeshi_app_v1';",
    "const [activeTab, setActiveTab] = useState('home'); // 'home' | 'katakana'",
    '{/* 任務 1 */}',
    '<button>',
    "const url = 'https://example.com';",
    'const cleaned = text.replace(/（[^）]*）/g, "");',
    '',
  ].join('\n');
  const stripped = stripComments(source);
  assert.deepEqual(findComments(stripped), []);
  assert.match(stripped, /const STORAGE_KEY = 'tabimeshi_app_v1';/);
  assert.match(stripped, /useState\('home'\);/);
  assert.match(stripped, /<button>/);
  assert.match(stripped, /https:\/\/example.com/);
  assert.match(stripped, /replace\(\/（\[\^）\]\*）\/g/);
});

test('App.jsx does not narrate itself with comments', () => {
  const comments = findComments(readFileSync('src/App.jsx', 'utf8'));
  assert.deepEqual(comments, []);
});
