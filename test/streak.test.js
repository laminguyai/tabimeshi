import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { advanceCurriculum, streakAfterVisit } from '../src/streak.js';

const progress = {
  date: '2026-12-07',
  kataReviewed: 3,
  phrasePracticed: 2,
  quizAnswered: 1,
  bannerDismissed: true,
};

test('a visit on the next day counts once, and finishing the lesson does not count again', () => {
  assert.equal(streakAfterVisit(4, '2026-12-07', '2026-12-07'), 4);
  assert.equal(streakAfterVisit(4, '2026-12-06', '2026-12-07'), 5);
  assert.equal(streakAfterVisit(4, '2026-12-01', '2026-12-07'), 1);

  const opened = streakAfterVisit(1, '2026-12-06', '2026-12-07');
  assert.equal(opened, 2);
  const next = advanceCurriculum({ currentDay: 4, streak: opened, dailyProgress: progress });
  assert.equal(next.streak, opened);
  assert.equal(next.currentDay, 5);
  assert.equal(next.dailyProgress.kataReviewed, 0);
  assert.equal(next.dailyProgress.phrasePracticed, 0);
  assert.equal(next.dailyProgress.quizAnswered, 0);
  assert.equal(next.dailyProgress.bannerDismissed, false);
  assert.equal(next.dailyProgress.date, '2026-12-07');
});

test('day 90 does not advance or change the streak', () => {
  const state = { currentDay: 90, streak: 3, dailyProgress: progress };
  assert.deepEqual(advanceCurriculum(state), state);
});

test('App.jsx no longer adds a streak inside the advance handler', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.doesNotMatch(src, /streak:\s*prev\.streak\s*\+\s*1/);
  assert.doesNotMatch(src, /86400000/);
});
