// Numbers as they're said. Speech recognition writes "three" as "3" and a
// learner may type either, so anything that compares spoken English against
// a sentence turns digits into words first.

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const SCALES: [number, string][] = [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand'], [100, 'hundred']];

/** 325 → ["three", "hundred", "twenty", "five"]. */
export function numberWords(n: number): string[] {
  if (n < 20) return [ONES[n]];
  if (n < 100) return n % 10 ? [TENS[Math.floor(n / 10)], ONES[n % 10]] : [TENS[n / 10]];
  for (const [size, name] of SCALES) {
    if (n >= size) {
      const rest = n % size;
      return [...numberWords(Math.floor(n / size)), name, ...(rest ? numberWords(rest) : [])];
    }
  }
  return [String(n)];
}

const ORDINAL: Record<string, string> = {
  one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth',
};
export function ordinalWords(n: number): string[] {
  const w = numberWords(n);
  const last = w[w.length - 1];
  w[w.length - 1] = ORDINAL[last] ?? (last.endsWith('y') ? `${last.slice(0, -1)}ieth` : `${last}th`);
  return w;
}

/** Every number in `text` ("3", "25th") spelled out in words. */
export function spellNumbers(text: string): string {
  return text.replace(/\d+(st|nd|rd|th)?/gi, (m, suffix: string | undefined) => {
    if (m.length > 12) return m;
    const n = parseInt(m, 10);
    return ` ${(suffix ? ordinalWords(n) : numberWords(n)).join(' ')} `;
  });
}

/** A number of any length as it's said. What isn't a plain count — a phone
 *  number's leading zero, a card number — goes digit by digit. */
export function digitWords(digits: string): string[] {
  if (digits.length > 12 || /^0\d/.test(digits)) return [...digits].map((d) => ONES[Number(d)]);
  return numberWords(Number(digits));
}

const SCALE = new Map(SCALES.map(([size, name]) => [name, size]));
const ZEROS = new Set(['zero', 'oh', 'o']);
/** "sixties" → 60. */
const DECADES = new Map(TENS.slice(2).map((t, i) => [`${t.slice(0, -1)}ies`, (i + 2) * 10]));

/** "1960s" → ["one", "thousand", "nine", "hundred", "sixties"]. */
export function decadeWords(n: number): string[] {
  const w = numberWords(n);
  return [...w.slice(0, -1), `${w[w.length - 1].slice(0, -1)}ies`];
}

/**
 * How many words from `at` make one spoken number, however it's read out:
 * "four hundred and fifty", "nineteen ninety six", "nine oh two". 0 when no
 * number starts there. "and", "a" and "oh" belong to it only where they can't
 * be anything else.
 */
export function numberRun(words: string[], at: number): number {
  const isNum = (w: string | undefined) =>
    w !== undefined && (ONES.includes(w) || (w !== '' && TENS.includes(w)) || SCALE.has(w) || DECADES.has(w));
  let i = at;
  while (i < words.length) {
    const w = words[i], next = words[i + 1];
    if (isNum(w)) {
      i++;
      if (DECADES.has(w)) break;
    } else if (w === 'a' && SCALE.has(next)) i++;
    else if (i > at && w === 'and' && SCALE.has(words[i - 1]) && isNum(next)) i++;
    else if (i > at && ZEROS.has(w) && (isNum(next) || ZEROS.has(next))) i++;
    else break;
  }
  return i - at;
}

/**
 * A spoken number as the digits it would be written with, so different
 * readings of one number come out the same: "four fifty" and "four hundred
 * and fifty" are both "450", "twenty eighteen" is "2018". Leading zeros are
 * dropped.
 */
export function numberDigits(words: string[]): string {
  let out = '', total = 0, cur = 0, open = false;
  let last: 'unit' | 'tens' | 'scale' = 'unit';
  const flush = () => {
    if (open) out += String(total + cur);
    total = 0; cur = 0; open = false; last = 'unit';
  };
  let suffix = '';
  for (const w of words) {
    if (w === 'and' || w === 'a') continue;
    if (ZEROS.has(w)) { flush(); out += '0'; continue; }
    const scale = SCALE.get(w);
    if (scale) {
      const by = open && cur ? cur : 1;
      if (scale === 100) cur = by * 100;
      else { total += by * scale; cur = 0; }
      last = 'scale';
    } else {
      const decade = DECADES.get(w);
      if (decade) suffix = 's';
      const tens = TENS.indexOf(w);
      const n = decade ?? (tens > 1 ? tens * 10 : ONES.indexOf(w));
      if (!(last === 'scale' || (last === 'tens' && n < 10))) flush();
      cur += n;
      last = n >= 20 ? 'tens' : 'unit';
    }
    open = true;
  }
  flush();
  return out.replace(/^0+(?=\d)/, '') + suffix;
}
