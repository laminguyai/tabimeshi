export function persistState(storage, key, state) {
  try {
    storage.setItem(key, JSON.stringify(state));
  } catch (error) {
    if (error?.name !== 'QuotaExceededError') throw error;
  }
}
