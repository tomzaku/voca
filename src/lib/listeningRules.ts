// The rules of the Listen page's drills, with no UI: how a dictation is
// graded and how a comprehension clip is scored. The Listen page and the
// world's listening activities both grade through this, and share how a
// recording is split up and voiced.

import { decadeWords, digitWords, numberDigits, numberRun, ordinalWords } from './spokenNumbers';

/** A dictation passes at this accuracy (%). */
export const DICTATION_PASS = 90;

/** Words without punctuation or case — "Well done!" typed as "well done"
 *  still matches; this is a dictation drill, not a punctuation test. */
export function normalizeWords(s: string): string[] {
  // Curly quotes too: captions write "it’s", recognisers "it's".
  return s.toLowerCase().replace(/[.,!?;:"'()‘’“”]/g, '').trim().split(/\s+/).filter(Boolean);
}

/** Spellings that are the same spoken word. */
const ALIASES = new Map([['ok', 'okay'], ['mr', 'mister'], ['vs', 'versus'], ['&', 'and']]);
const CURRENCY: Record<string, [one: string, many: string]> = {
  $: ['dollar', 'dollars'], '£': ['pound', 'pounds'], '€': ['euro', 'euros'],
};

/** A word as it's said. `free` ones are implied by how a number is written —
 *  the "dollars" in $4.50, the "o'clock" in 7:00 — and may be left out. */
interface Spoken { s: string; free?: boolean }
const say = (words: string[]): Spoken[] => words.map((s) => ({ s }));
const free = (...words: string[]): Spoken[] => words.map((s) => ({ s, free: true }));

/**
 * One written word as the words it's *said* as. Speech recognition writes
 * "three" as "3" and "four fifty" as "$4.50" — and a learner typing a
 * dictation may do either — so both sides are compared in spoken form.
 */
function spokenForms(token: string): Spoken[] {
  const alias = ALIASES.get(token);
  if (alias) return say([alias]);
  if (!/[\p{L}\p{N}]/u.test(token)) return []; // a dash on its own isn't said
  if (/^\d+$/.test(token)) return say(digitWords(token));
  if (/^\d{1,3}(,\d{3})+$/.test(token)) return say(digitWords(token.replace(/,/g, '')));
  let m = token.match(/^(\d{1,12})(st|nd|rd|th)$/);
  if (m) return say(ordinalWords(Number(m[1])));
  m = token.match(/^(\d{0,2}[2-9]0)s$/);
  if (m) return say(decadeWords(Number(m[1])));
  m = token.match(/^([$£€])([\d,]+)(?:\.(\d\d))?$/);
  if (m) {
    const whole = digitWords(m[2].replace(/,/g, ''));
    const unit = free(CURRENCY[m[1]][whole.join() === 'one' ? 0 : 1]);
    const cents = Number(m[3] ?? 0);
    return [...say(whole), ...unit, ...(cents ? [...free('and'), ...say(digitWords(String(cents))), ...free('cents')] : [])];
  }
  m = token.match(/^(\d{1,2}):(\d\d)(.*)$/);
  if (m) {
    const mins = m[2] === '00' ? free('oclock') : say(m[2][0] === '0' ? ['oh', ...digitWords(m[2][1])] : digitWords(m[2]));
    return [...say(digitWords(String(Number(m[1])))), ...mins, ...(m[3] ? spokenForms(m[3]) : [])];
  }
  m = token.match(/^(.*\d)\.(\d+)(.*)$/);
  if (m) return [...spokenForms(m[1]), ...free('point'), ...say([...m[2]].flatMap(digitWords)), ...(m[3] ? spokenForms(m[3]) : [])];
  m = token.match(/^(.*\d)%$/);
  if (m) return [...spokenForms(m[1]), ...say(['percent'])];
  m = token.match(/^(\d*)(?:½|(?<!\d)1\/2)$/);
  if (m) return [...(m[1] ? say(digitWords(m[1])) : []), ...free('and', 'a'), ...say(['half'])];
  if (/^#\d/.test(token)) return [...free('number'), ...spokenForms(token.slice(1))];
  m = token.match(/^(\d+)[-–](\d+)$/); // "1-10", or part of a phone number
  if (m) return [...say(digitWords(m[1])), ...free('to'), ...say(digitWords(m[2]))];
  // "4pm", "twenty-five": split letters from digits and on hyphens.
  const parts = token.split(/[-–—/]|(?<=\d)(?=[a-z])|(?<=[a-z])(?=\d)/).filter(Boolean);
  return parts.length > 1 ? parts.flatMap(spokenForms) : say([token]);
}

/** The text as display words, each with the spoken words it compares as. */
function tokenize(s: string): { word: string; spoken: Spoken[] }[] {
  return s.toLowerCase().split(/\s+/)
    // Punctuation goes, except inside a number: 4:15, $4.50, 1,200.
    .map((t) => t.replace(/[!?;"'()‘’“”]|(?<!\d)[.,:]|[.,:](?!\d)/g, ''))
    .filter(Boolean)
    .map((word) => ({ word, spoken: spokenForms(word) }));
}

/** Where the numbers are in `words`, and the digits each comes to. Implied
 *  words are looked through, so "$4.50" is one number: 450. */
function numbersIn(words: Spoken[]): { from: number; to: number; digits: string }[] {
  const at = words.flatMap((w, i) => (w.free ? [] : [i]));
  const plain = at.map((i) => words[i].s);
  const out: { from: number; to: number; digits: string }[] = [];
  for (let i = 0; i < plain.length;) {
    const n = numberRun(plain, i);
    if (n) out.push({ from: at[i], to: at[i + n - 1] + 1, digits: numberDigits(plain.slice(i, i + n)) });
    i += n || 1;
  }
  return out;
}

/**
 * What was heard, with each number that's also in the sentence reworded the
 * sentence's way: "450" becomes "four fifty" or "four hundred and fifty",
 * whichever was there to be read. One that isn't in it is left as heard.
 */
function matchNumbers(target: Spoken[], heard: Spoken[]): Spoken[] {
  const wanted = new Map<string, Spoken[][]>();
  for (const { from, to, digits } of numbersIn(target)) {
    wanted.set(digits, [...(wanted.get(digits) ?? []), say(target.slice(from, to).filter((w) => !w.free).map((w) => w.s))]);
  }
  const out: Spoken[] = [];
  let at = 0;
  for (const { from, to, digits } of numbersIn(heard)) {
    const ways = wanted.get(digits);
    if (!ways) continue;
    // Said twice, two ways: take them in order, and keep the last for any more.
    const way = ways.length > 1 ? ways.shift()! : ways[0];
    out.push(...heard.slice(at, from), ...way, ...heard.slice(from, to).filter((w) => w.free));
    at = to;
  }
  return [...out, ...heard.slice(at)];
}

export interface DictationGrade {
  /** The sentence's words, each marked heard right or not. */
  words: { word: string; ok: boolean }[];
  accuracy: number;
  passed: boolean;
}

/**
 * Grade a typed (or spoken) dictation by aligning it with the sentence
 * (longest common subsequence), so one missed or extra word costs that word
 * only — not every word after it. Extra words still count against the score.
 *
 * Alignment runs on spoken forms ("25" → twenty five), so a number written as
 * digits on one side and words on the other still matches, whichever way it's
 * read; a sentence word is right when every word it's said as was heard.
 */
export function gradeDictation(sentence: string, typed: string): DictationGrade {
  const targetWords = tokenize(sentence);
  const target = targetWords.flatMap((w, i) => w.spoken.map((t) => ({ ...t, i, free: t.free && t.s !== 'point' })));
  const said = matchNumbers(target, tokenize(typed).flatMap((w) => w.spoken));
  const n = target.length, m = said.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = target[i].s === said[j].s ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const ok = new Array<boolean>(n).fill(false);
  const hit = new Array<boolean>(m).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (target[i].s === said[j].s) { ok[i] = true; hit[j] = true; i++; j++; }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++;
    else j++;
  }
  const matched = ok.filter(Boolean).length;
  // An implied word counts only when it was matched.
  const total = Math.max(
    target.filter((t, i) => !t.free || ok[i]).length,
    said.filter((t, j) => !t.free || hit[j]).length,
  );
  const accuracy = total ? Math.round((matched / total) * 100) : 0;
  const words: DictationGrade['words'] = [];
  targetWords.forEach(({ word, spoken }, wi) => {
    // A dash isn't said, so it goes with the word before it.
    const right = spoken.length ? target.every((t, ti) => t.i !== wi || t.free || ok[ti]) : words[wi - 1]?.ok ?? matched > 0;
    words.push({ word, ok: right });
  });
  return { words, accuracy, passed: accuracy >= DICTATION_PASS };
}

/** Right answers in a comprehension set; unanswered questions count wrong. */
export function scoreAnswers(questions: { correctIndex: number }[], answers: (number | null)[]): number {
  return questions.reduce((n, q, i) => n + (answers[i] === q.correctIndex ? 1 : 0), 0);
}

// splitSentences lives with the rest of how speech is cut (speechChunks), so
// the podcast recorder splits a script exactly as the player does.
export { splitSentences } from './speechChunks';

/** One voice per speaker, handed out from `pool` in the order speakers first
 *  speak — so each keeps the same voice for the whole recording, however
 *  many there are. */
export function assignVoices(speakers: string[], pool: readonly string[]): Record<string, string> {
  const voice: Record<string, string> = {};
  let n = 0;
  for (const s of speakers) {
    if (!(s in voice)) voice[s] = pool[n++ % pool.length];
  }
  return voice;
}

/** Sentences checked before today's dictation counts as done — dictation keeps
 *  no record of a session, so the page and the widget card share this bar. */
export const DICTATION_SESSION = 3;
