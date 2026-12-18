import { chartSymbol } from './pronunciation';

// Which letters of a word spell which of its sounds — "think" is th·i·n·k over
// /θ ɪ ŋ k/ — so a pronunciation result can point at the letters you got
// wrong, not just at an IPA symbol a learner may not read.
//
// English spelling isn't regular, so this is a small alignment rather than a
// rule set: each sound may take a run of letters that's a known spelling of
// it (free), letters can be silent (cheap for the usual suspects: the e of
// "make", the k of "knife"), and a sound can have no letters of its own (the
// /j/ hidden in the u of "use", the /s/ in the x of "box"). The cheapest
// alignment wins; one that needs too many guesses returns null and the caller
// falls back to the sounds alone.

/** Known spellings per chart symbol (lib/pronunciation's chartSymbol). */
const SPELLINGS: Record<string, string[]> = {
  'ɪ': ['i', 'y', 'e', 'ui', 'o', 'u', 'a', 'ie', 'ee', 'ea'],
  'e': ['e', 'ea', 'ai', 'a', 'ie', 'ay', 'ue', 'eo'],
  'æ': ['a', 'ai', 'au'],
  'ʌ': ['u', 'o', 'ou', 'oo', 'oe'],
  'ɒ': ['o', 'a', 'ou', 'au', 'ow'],
  'ʊ': ['oo', 'u', 'ou', 'o'],
  'ə': ['a', 'e', 'i', 'o', 'u', 'y', 'ou', 'ar', 'er', 'or', 'ur', 're', 'our', 'ure', 'io', 'ia', 'ai', 'ei', 'eo'],
  'iː': ['ee', 'ea', 'e', 'ie', 'ei', 'i', 'y', 'ey', 'eo', 'ae', 'ay', 'oe'],
  'ɜː': ['er', 'ir', 'ur', 'or', 'ear', 'our', 'yr', 'err', 'urr', 'irr', 'ar', 're', 'e', 'i', 'u', 'o', 'ea'],
  'ɑː': ['a', 'ar', 'al', 'ear', 'au', 'er', 'aa', 'o'],
  'ɔː': ['or', 'oor', 'ore', 'oar', 'our', 'aw', 'au', 'al', 'a', 'ough', 'augh', 'oa', 'ar', 'o', 'ou'],
  'uː': ['oo', 'u', 'ue', 'ew', 'o', 'ou', 'ui', 'oe', 'ough', 'eu', 'wo'],
  'eɪ': ['a', 'ai', 'ay', 'ea', 'ei', 'ey', 'aigh', 'eigh', 'e', 'et', 'ae'],
  'aɪ': ['i', 'y', 'ie', 'igh', 'uy', 'ai', 'ei', 'eye', 'ye', 'is', 'eigh'],
  'ɔɪ': ['oy', 'oi'],
  'aʊ': ['ou', 'ow', 'ough'],
  'əʊ': ['o', 'oa', 'ow', 'oe', 'ou', 'ough', 'eau', 'ew', 'oh'],
  'ɪə': ['ear', 'eer', 'ere', 'ier', 'eir', 'er', 'eo', 'ea', 'ee', 'e', 'i'],
  'eə': ['air', 'are', 'ear', 'ere', 'eir', 'ar', 'aer', 'ai', 'a', 'e'],
  'ʊə': ['ure', 'our', 'oor', 'ur', 'u', 'oo', 'ou'],
  'p': ['p', 'pp'],
  'b': ['b', 'bb'],
  't': ['t', 'tt', 'ed', 'th', 'pt', 'd'],
  'd': ['d', 'dd', 'ed'],
  'k': ['k', 'c', 'ck', 'ch', 'q', 'cc', 'x', 'que', 'kk', 'cq'],
  'g': ['g', 'gg', 'gu', 'gh', 'x'],
  'f': ['f', 'ff', 'ph', 'gh'],
  'v': ['v', 'f', 'vv', 'ph'],
  'θ': ['th'],
  'ð': ['th'],
  's': ['s', 'ss', 'c', 'ce', 'sc', 'ps', 'x', 'st', 'z'],
  'z': ['z', 'zz', 's', 'ss', 'x', 'se', 'ze'],
  'ʃ': ['sh', 'ti', 'ci', 'ch', 's', 'ss', 'sci', 'ce', 'si', 'ssi'],
  'ʒ': ['s', 'si', 'g', 'ge', 'z', 'ti'],
  'h': ['h', 'wh'],
  'tʃ': ['ch', 'tch', 't', 'ti', 'c', 'cz'],
  'dʒ': ['j', 'g', 'ge', 'dge', 'dg', 'gg', 'd', 'di', 'gi'],
  'm': ['m', 'mm', 'mb', 'mn', 'lm'],
  'n': ['n', 'nn', 'kn', 'gn', 'pn', 'ne'],
  'ŋ': ['ng', 'n'],
  'l': ['l', 'll', 'le'],
  'r': ['r', 'rr', 'wr', 'rh'],
  'j': ['y', 'i', 'j', 'u', 'e'],
  'w': ['w', 'u', 'wh', 'o'],
};

/** Letters that are often silent — "make", "knife", "listen", "half", "guess". */
const OFTEN_SILENT = new Set(['e', 'h', 'b', 'k', 'g', 'w', 'u', 'l', 't', 'p', 'n', 's', 'd', 'r', 'a', 'o', 'i']);
const VOWELS = /^[aeiouy]+$/;
/** The chart's vowels (and the eSpeak ones it doesn't list). */
const isVowelPhone = (p: string) => /[aeiouæɑɒɔəɚɛɜɪʊʌᵻɐ]/.test(p);

const COST = {
  /** A letter run that isn't a listed spelling: a vowel run for a vowel sound… */
  vowelGuess: 1.5,
  /** …or a single letter for any other sound. */
  guess: 3,
  silent: 1,
  /** A doubled letter ("ll", "tt") left silent after the first. */
  double: 0.25,
  rareSilent: 3,
  /** A sound with no letters of its own. */
  hidden: 2,
};

/** One run of the word's letters and the sounds it spells. */
export interface SpelledGroup {
  /** The letters in order, each marked silent or not. */
  letters: { text: string; silent: boolean }[];
  /** Indexes into the phone list — usually one; two for an x, none never. */
  phones: number[];
}

/**
 * Split `word` into letter groups, one per sound (more or less), for `phones`
 * as the scorer tokenized them. Null when the letters and sounds don't fit
 * together well enough to show — a word whose IPA is for another form, or
 * one with too much silent spelling to trust.
 */
export function spellSounds(word: string, phones: string[]): SpelledGroup[] | null {
  const chars = [...word];
  const lower = chars.map((c) => c.toLowerCase());
  const isLetter = lower.map((c) => /\p{L}/u.test(c));
  const N = chars.length, P = phones.length;
  if (!P || !isLetter.some(Boolean)) return null;
  const spellings = phones.map((p) => SPELLINGS[chartSymbol(p) ?? p] ?? []);
  const vowel = phones.map(isVowelPhone);

  // dp[i][j]: cheapest way to spell the first j sounds with the first i letters.
  const W = P + 1;
  const dp = new Float64Array((N + 1) * W).fill(Infinity);
  // How each cell was reached: letters taken (0 = sound hidden), or -1 = a silent letter.
  const how = new Int8Array((N + 1) * W);
  dp[0] = 0;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= P; j++) {
      const here = dp[i * W + j];
      if (here === Infinity) continue;
      const relax = (ni: number, nj: number, cost: number, step: number) => {
        const k = ni * W + nj;
        if (here + cost < dp[k]) { dp[k] = here + cost; how[k] = step; }
      };
      if (i < N) {
        // This letter is silent — or not a letter at all (a space, a hyphen).
        const c = lower[i];
        const cost = !isLetter[i] ? 0
          : i > 0 && lower[i - 1] === c ? COST.double
          : OFTEN_SILENT.has(c) ? COST.silent
          : COST.rareSilent;
        relax(i + 1, j, cost, -1);
      }
      if (j < P) {
        relax(i, j + 1, COST.hidden, 0);
        for (let n = 1; n <= 4 && i + n <= N; n++) {
          if (!isLetter.slice(i, i + n).every(Boolean)) break;
          const run = lower.slice(i, i + n).join('');
          const cost = spellings[j].includes(run) ? 0
            : vowel[j] && VOWELS.test(run) && n <= 3 ? COST.vowelGuess
            : n === 1 ? COST.guess
            : Infinity;
          if (cost < Infinity) relax(i + n, j + 1, cost, n);
        }
      }
    }
  }
  const total = dp[N * W + P];
  // A guess on every other sound is a sign the IPA isn't this word's.
  if (!(total <= 2 + P * 0.75)) return null;

  // Walk back: which sound (if any) owns each letter, and which sounds were hidden.
  const owner: (number | null)[] = new Array(N).fill(null);
  const hidden: number[] = [];
  for (let i = N, j = P; i > 0 || j > 0;) {
    const step = how[i * W + j];
    if (step === -1) { i -= 1; continue; }
    j -= 1;
    if (step === 0) hidden.push(j);
    for (let n = 0; n < step; n++) owner[--i] = j;
  }

  // One group per sound that has letters; silent letters and hidden sounds
  // join the group before them (or after, at the very start).
  const groups: SpelledGroup[] = [];
  let lead: { text: string; silent: boolean }[] = [];
  for (let i = 0; i < N; i++) {
    const j = owner[i];
    if (j === null) {
      const bit = { text: chars[i], silent: true };
      if (groups.length) groups[groups.length - 1].letters.push(bit);
      else lead.push(bit);
    } else if (groups.length && groups[groups.length - 1].phones.includes(j)) {
      groups[groups.length - 1].letters.push({ text: chars[i], silent: false });
    } else {
      groups.push({ letters: [...lead, { text: chars[i], silent: false }], phones: [j] });
      lead = [];
    }
  }
  if (!groups.length) return null;
  // A hidden sound goes with the letters that can spell it: the x of "box"
  // holds /k s/, the u of "use" holds /j uː/. Otherwise with the sound before.
  for (const j of hidden.sort((a, b) => a - b)) {
    const before = [...groups].reverse().find((g) => g.phones[0] < j);
    const after = groups.find((g) => g.phones[0] > j);
    const home = after && (!before || spellings[j].includes(spokenLetters(after))) ? after : before ?? groups[0];
    home.phones.push(j);
    home.phones.sort((a, b) => a - b);
  }
  return groups;
}

/** The letters a group says out loud, e.g. "th" — silent ones left out. */
export const spokenLetters = (g: SpelledGroup) => g.letters.filter((l) => !l.silent).map((l) => l.text).join('').toLowerCase();

/** The letters that spell sound `index` of `word` ("th"), or undefined when they can't be lined up. */
export function lettersFor(word: string, phones: string[], index: number): string | undefined {
  const g = spellSounds(word, phones)?.find((x) => x.phones.includes(index));
  return g ? spokenLetters(g) || undefined : undefined;
}
