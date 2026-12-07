import { COURSE_DAYS } from './stage.js';

export function assertBackup(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid');
  const day = data.currentDay;
  if (!Number.isInteger(day) || day < 1 || day > COURSE_DAYS) throw new Error('Invalid');
  return data;
}
