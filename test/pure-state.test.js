import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { findImpureStateUpdates } from '../scripts/pure-state.mjs';

const pastAdvance = `
setState((prev) => {
  const next = advanceCurriculum(prev);
  setQuizMode(quizModeForDay(next.currentDay));
  showNotice('已完成修行！推進至 Day ' + next.currentDay);
  return { ...prev, currentDay: next.currentDay, streak: next.streak };
});
`;

const pastQuiz = `
setState((prev) => {
  if (option.isCorrect && wasMistake) {
    setTimeout(() => showNotice('已從錯題簿移除！', '你已成功掌握呢條日本實景題'), 200);
  }
  return { ...prev };
});
`;

test('the old advance and quiz updaters are rejected by name', () => {
  const advance = findImpureStateUpdates(pastAdvance);
  const quiz = findImpureStateUpdates(pastQuiz);
  assert.equal(advance.length, 1);
  assert.match(advance[0].message, /State updaters must be pure/);
  assert.match(advance[0].message, /Move setQuizMode, showNotice out of setState/);
  assert.equal(quiz.length, 1);
  assert.match(quiz[0].message, /Move setTimeout, showNotice out of setState/);
});

test('App.jsx state updaters do not call other setters or timers', () => {
  const findings = findImpureStateUpdates(readFileSync('src/App.jsx', 'utf8'));
  assert.deepEqual(findings, []);
});
