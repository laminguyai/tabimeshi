export function mergeById(base, custom) {
  const map = new Map(base.map((item) => [item.id, item]));
  for (const item of custom || []) {
    if (item?.id) map.set(item.id, item);
  }
  return Array.from(map.values());
}
