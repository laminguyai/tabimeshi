function skipString(source, i) {
  const quote = source[i];
  if (quote !== '"' && quote !== "'" && quote !== '`') return i;
  for (let j = i + 1; j < source.length; j++) {
    if (source[j] === '\\') {
      j += 1;
      continue;
    }
    if (source[j] === quote) return j + 1;
  }
  return source.length;
}

export function findComments(source) {
  const comments = [];
  for (let i = 0; i < source.length; i++) {
    const skipped = skipString(source, i);
    if (skipped !== i) {
      i = skipped - 1;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      const stop = end === -1 ? source.length : end;
      comments.push(source.slice(i, stop));
      i = stop - 1;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? source.length : end + 2;
      comments.push(source.slice(i, stop));
      i = stop - 1;
    }
  }
  return comments;
}

function commentRanges(source) {
  const ranges = [];
  for (let i = 0; i < source.length; i++) {
    const skipped = skipString(source, i);
    if (skipped !== i) {
      i = skipped - 1;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      ranges.push([i, end === -1 ? source.length : end]);
      i = (end === -1 ? source.length : end) - 1;
      continue;
    }
    if (source[i] === '/' && source[i + 1] === '*') {
      const end = source.indexOf('*/', i + 2);
      const stop = end === -1 ? source.length : end + 2;
      let start = i;
      let finish = stop;
      const before = source.slice(0, i).match(/\{\s*$/);
      const after = source.slice(stop).match(/^\s*\}/);
      if (before && after) {
        start = i - before[0].length;
        finish = stop + after[0].length;
      }
      ranges.push([start, finish]);
      i = finish - 1;
    }
  }
  return ranges;
}

export function stripComments(source) {
  const ranges = commentRanges(source);
  let out = source;
  for (const [start, end] of ranges.reverse()) {
    const lineStart = out.lastIndexOf('\n', start - 1) + 1;
    const lineEnd = out.indexOf('\n', end);
    const before = out.slice(lineStart, start);
    const after = lineEnd === -1 ? '' : out.slice(end, lineEnd);
    if (before.trim() === '' && after.trim() === '') {
      const dropTo = lineEnd === -1 ? out.length : lineEnd + 1;
      out = out.slice(0, lineStart) + out.slice(dropTo);
    } else {
      let cut = start;
      while (cut > lineStart && out[cut - 1] === ' ') cut -= 1;
      out = out.slice(0, cut) + out.slice(end);
    }
  }
  return out;
}
