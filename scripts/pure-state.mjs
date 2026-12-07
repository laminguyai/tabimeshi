const CALL = /\b(setTimeout|setInterval|showNotice|setQuizMode|setActiveTab|setKataIdx|setPickedOptionId|localStorage|document)\s*\(/g;

function skipStringOrComment(source, i) {
  const c = source[i];
  const next = source[i + 1];
  if (c === '"' || c === "'" || c === '`') {
    for (let j = i + 1; j < source.length; j++) {
      if (source[j] === '\\') {
        j += 1;
        continue;
      }
      if (source[j] === c) return j + 1;
    }
    return source.length;
  }
  if (c === '/' && next === '/') {
    const end = source.indexOf('\n', i);
    return end === -1 ? source.length : end + 1;
  }
  if (c === '/' && next === '*') {
    const end = source.indexOf('*/', i + 2);
    return end === -1 ? source.length : end + 2;
  }
  return i;
}

function blockEnd(source, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < source.length; i++) {
    const skipped = skipStringOrComment(source, i);
    if (skipped !== i) {
      i = skipped - 1;
      continue;
    }
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function findImpureStateUpdates(source) {
  const findings = [];
  const start = /setState\(\s*(?:\(\s*\w+\s*\)|\w+)\s*=>\s*\{/g;
  let match;
  while ((match = start.exec(source))) {
    const open = match.index + match[0].length - 1;
    const end = blockEnd(source, open);
    if (end < 0) continue;
    const body = source.slice(open, end + 1);
    const names = [];
    let call;
    CALL.lastIndex = 0;
    while ((call = CALL.exec(body))) names.push(call[1]);
    if (names.length === 0) continue;
    const unique = [...new Set(names)];
    findings.push({
      index: match.index,
      calls: unique,
      message: `State updaters must be pure. Move ${unique.join(', ')} out of setState.`,
    });
  }
  return findings;
}
