/**
 * The first `"text"` string in a JSON reply that is still arriving, decoded as far as it has come:
 * an improved passage can be shown while the model is still writing it.
 */
export function partialText(raw: string): string | null {
  const key = /"text"\s*:\s*"/.exec(raw);
  if (!key) return null;
  let out = '';
  for (let i = key.index + key[0].length; i < raw.length; i++) {
    const c = raw[i];
    if (c === '"') return out;
    if (c !== '\\') { out += c; continue; }
    const next = raw[i + 1];
    if (next === undefined) return out;
    if (next === 'u') {
      const hex = raw.slice(i + 2, i + 6);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) return out;
      out += String.fromCharCode(parseInt(hex, 16));
      i += 5;
      continue;
    }
    out += ({ n: '\n', t: '\t', r: '\r', b: '\b', f: '\f' } as Record<string, string>)[next] ?? next;
    i += 1;
  }
  return out;
}

/**
 * The top-level fields of a JSON object reply that is still arriving, but only those whose
 * value is complete: a half-written string or list is left out rather than guessed at.
 */
export function finishedFields(raw: string): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const start = raw.indexOf('{');
  if (start === -1) return out;
  let depth = 0;
  let inString = false;
  let escaped = false;
  let keyStart = -1;
  let key: string | null = null;
  let valueStart = -1;
  const take = (end: number) => {
    if (key !== null && valueStart !== -1) {
      try { out[key] = JSON.parse(raw.slice(valueStart, end)); } catch { /* not a whole value */ }
    }
    key = null;
    valueStart = -1;
  };
  for (let i = start; i < raw.length; i++) {
    const c = raw[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === '"') {
        inString = false;
        if (keyStart !== -1) {
          try { key = JSON.parse(raw.slice(keyStart, i + 1)); } catch { key = null; }
          keyStart = -1;
        }
      }
      continue;
    }
    if (c === '"') {
      inString = true;
      if (depth === 1 && key === null) keyStart = i;
    } else if (c === '{' || c === '[') {
      depth++;
    } else if (c === '}' || c === ']') {
      if (depth === 1) take(i);
      depth--;
    } else if (depth === 1 && c === ':' && key !== null && valueStart === -1) {
      valueStart = i + 1;
    } else if (depth === 1 && c === ',') {
      take(i);
    }
  }
  return out;
}

/** The finished items — strings, or objects with nothing nested in them — of the list `key` in a JSON reply that is still arriving. */
export function finishedItems(raw: string, key: string): unknown[] {
  const list = new RegExp(`"${key}"\\s*:\\s*\\[`).exec(raw);
  if (!list) return [];
  const out: unknown[] = [];
  const next = /\s*("(?:[^"\\]|\\.)*"|\{(?:[^{}"]|"(?:[^"\\]|\\.)*")*\})\s*,?/y;
  next.lastIndex = list.index + list[0].length;
  for (let m = next.exec(raw); m; m = next.exec(raw)) {
    try { out.push(JSON.parse(m[1])); } catch { /* not a whole item */ }
  }
  return out;
}
