import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { COMPREHENSION, comprehensionPercent } from '../src/score.js';

const earned =
  COMPREHENSION.base + COMPREHENSION.kataMax + COMPREHENSION.phraseMax + COMPREHENSION.quizMax;

test('the ceiling equals the points a perfect record can earn', () => {
  assert.equal(COMPREHENSION.cap, earned);
  assert.equal(
    comprehensionPercent({
      katakanaStatus: { a: 'easy', b: 'easy' },
      katakanaCount: 2,
      masteredCount: 4,
      phraseCount: 4,
      quizCorrect: 8,
      quizTotal: 8,
    }),
    COMPREHENSION.cap
  );
});

test('an untouched record stays at the starting 20', () => {
  assert.equal(
    comprehensionPercent({
      katakanaStatus: {},
      katakanaCount: 16,
      masteredCount: 0,
      phraseCount: 12,
      quizCorrect: 0,
      quizTotal: 0,
    }),
    COMPREHENSION.base
  );
});

test('App.jsx does not keep a separate 85 ceiling', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.doesNotMatch(src, /Math\.min\(85/);
  assert.doesNotMatch(src, />85%/);
  assert.match(src, /COMPREHENSION\.cap/);
});
