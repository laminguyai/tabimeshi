import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { persistState } from '../src/persist.js';

test('quota errors are ignored and every other storage error is thrown', () => {
  const saved = [];
  persistState(
    {
      setItem(key, value) {
        saved.push([key, value]);
      },
    },
    'tabimeshi_app_v1',
    { currentDay: 2 }
  );
  assert.deepEqual(saved, [['tabimeshi_app_v1', JSON.stringify({ currentDay: 2 })]]);

  const quota = {
    setItem() {
      const error = new Error('full');
      error.name = 'QuotaExceededError';
      throw error;
    },
  };
  assert.doesNotThrow(() => persistState(quota, 'tabimeshi_app_v1', { currentDay: 2 }));

  assert.throws(
    () =>
      persistState(
        {
          setItem() {
            throw new TypeError('boom');
          },
        },
        'tabimeshi_app_v1',
        { currentDay: 2 }
      ),
    TypeError
  );
});

test('the save effect does not keep a comment that says quota while swallowing every error', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.doesNotMatch(src, /Ignore quota errors gracefully/);
  assert.match(src, /persistState\(localStorage, STORAGE_KEY, state\)/);
});
