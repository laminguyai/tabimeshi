import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  COURSE_DAYS,
  quizModeForDay,
  stageForDay,
  stageForQuizMode,
  stageOptionLabel,
  stagePeriod,
} from '../src/stage.js';

test('day 30, 31, 60, and 61 are the only stage boundaries', () => {
  assert.equal(stageForDay(1), 1);
  assert.equal(stageForDay(30), 1);
  assert.equal(stageForDay(31), 2);
  assert.equal(stageForDay(60), 2);
  assert.equal(stageForDay(61), 3);
  assert.equal(stageForDay(COURSE_DAYS), 3);
  assert.equal(quizModeForDay(30), 'lv1');
  assert.equal(quizModeForDay(31), 'lv2');
  assert.equal(quizModeForDay(60), 'lv2');
  assert.equal(quizModeForDay(61), 'lv3');
  assert.equal(stageForQuizMode('lv1'), 1);
  assert.equal(stageForQuizMode('lv2'), 2);
  assert.equal(stageForQuizMode('lv3'), 3);
  assert.equal(stageOptionLabel(30), '(Month 1 初階)');
  assert.equal(stageOptionLabel(31), '(Month 2 進階)');
  assert.equal(stageOptionLabel(61), '(Month 3 實戰)');
  assert.equal(stagePeriod(1), 'Month 1 ・ Day 1 – 30');
  assert.equal(stagePeriod(2), 'Month 2 ・ Day 31 – 60');
  assert.equal(stagePeriod(3), 'Month 3 ・ Day 61 – 90');
});

test('App.jsx does not keep a second copy of the 30/60 day boundaries', () => {
  const src = readFileSync('src/App.jsx', 'utf8');
  assert.equal((src.match(/<=\s*30/g) || []).length, 0, src);
  assert.equal((src.match(/<=\s*60/g) || []).length, 0);
  assert.doesNotMatch(src, /Math\.min\(90/);
  assert.doesNotMatch(src, /length:\s*90/);
  assert.doesNotMatch(src, />=\s*90/);
  assert.doesNotMatch(src, /\/\s*90/);
  assert.doesNotMatch(src, /\/90/);
  assert.doesNotMatch(src, /currentStage === 1 \? 'lv1'/);
  assert.doesNotMatch(src, /quizMode === 'lv1' \? 1/);
});
