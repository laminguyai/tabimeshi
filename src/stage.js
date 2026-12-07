export const COURSE_DAYS = 90;
export const STAGE_ENDS = [30, 60, COURSE_DAYS];

const STAGE_OPTION_LABEL = {
  1: '(Month 1 初階)',
  2: '(Month 2 進階)',
  3: '(Month 3 實戰)',
};

export function stageForDay(day) {
  if (day <= STAGE_ENDS[0]) return 1;
  if (day <= STAGE_ENDS[1]) return 2;
  return 3;
}

export function quizModeForStage(stage) {
  if (stage <= 1) return 'lv1';
  if (stage === 2) return 'lv2';
  return 'lv3';
}

export function quizModeForDay(day) {
  return quizModeForStage(stageForDay(day));
}

export function stageForQuizMode(mode) {
  if (mode === 'lv1') return 1;
  if (mode === 'lv2') return 2;
  return 3;
}

export function stageOptionLabel(day) {
  return STAGE_OPTION_LABEL[stageForDay(day)];
}

export function stagePeriod(stage) {
  const start = stage === 1 ? 1 : STAGE_ENDS[stage - 2] + 1;
  const end = STAGE_ENDS[stage - 1];
  return `Month ${stage} ・ Day ${start} – ${end}`;
}
