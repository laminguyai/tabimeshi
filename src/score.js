const PARTS = {
  base: 20,
  kataMax: 22,
  phraseMax: 20,
  quizMax: 18,
};

export const COMPREHENSION = {
  ...PARTS,
  cap: PARTS.base + PARTS.kataMax + PARTS.phraseMax + PARTS.quizMax,
};

export function comprehensionPercent({
  katakanaStatus,
  katakanaCount,
  masteredCount,
  phraseCount,
  quizCorrect,
  quizTotal,
}) {
  const kataPts = Object.values(katakanaStatus).reduce(
    (sum, value) => sum + (value === 'easy' ? 1 : value === 'good' ? 0.6 : 0.2),
    0
  );
  const kataBonus = Math.min(
    COMPREHENSION.kataMax,
    Math.round((kataPts / katakanaCount) * COMPREHENSION.kataMax)
  );
  const phraseBonus = Math.min(
    COMPREHENSION.phraseMax,
    Math.round((masteredCount / phraseCount) * COMPREHENSION.phraseMax)
  );
  const accuracy = quizTotal > 0 ? quizCorrect / quizTotal : 0;
  const volume = Math.min(1, quizTotal / 8);
  const quizBonus = Math.round(accuracy * volume * COMPREHENSION.quizMax);
  return Math.min(
    COMPREHENSION.cap,
    COMPREHENSION.base + kataBonus + phraseBonus + quizBonus
  );
}
