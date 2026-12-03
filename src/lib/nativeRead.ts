/**
 * The device voice (speechSynthesis), readable with pause and resume. Its own
 * pause() can't be relied on: some browsers ignore it, and Chrome drops a
 * read left paused too long. So pausing cancels the speech and remembers the
 * word it had reached, and resuming speaks the rest from that word.
 *
 * Many voices (Chrome's Google voices, most of Android) never report which
 * word they're on, so the read goes a sentence per utterance — a resume never
 * goes back further than the sentence it was in — and, with no word reported,
 * the place within that sentence is reckoned from how long it has been speaking.
 */
export type NativeRead = {
  /** Settles when the read finishes, fails or is stopped; never on a pause. */
  done: Promise<void>;
  pause(): void;
  resume(): void;
  stop(): void;
};

type Synth = Pick<SpeechSynthesis, 'speak' | 'cancel'>;
type MakeUtterance = (text: string) => SpeechSynthesisUtterance;

/** Characters a second at rate 1 — a little under typical speech, so an estimate lands early rather than skips. */
const CHARS_PER_SECOND = 12;

/** Where each sentence of `text` ends, the last always `text.length`. */
function sentenceEnds(text: string): number[] {
  const ends: number[] = [];
  const re = /[.!?]+["')\]]*\s+/g;
  for (let m = re.exec(text); m; m = re.exec(text)) ends.push(m.index + m[0].length);
  if (ends[ends.length - 1] !== text.length) ends.push(text.length);
  return ends;
}

/** The start of the word at `i`, no earlier than `floor`. */
function wordStart(text: string, i: number, floor: number): number {
  while (i > floor && !/\s/.test(text[i - 1])) i--;
  return i;
}

export function startNativeRead(
  synth: Synth,
  makeUtterance: MakeUtterance,
  text: string,
  options: { rate: number; onStart?: () => void; onEnd?: () => void; now?: () => number },
): NativeRead {
  const now = options.now ?? (() => performance.now());
  const ends = sentenceEnds(text);
  // Where the word being spoken starts, in `text`; resuming starts from it.
  let from = 0;
  let holding = false;
  let finished = false;
  let started = false;
  let current: SpeechSynthesisUtterance | null = null;
  // The utterance being spoken: where it starts and ends, when it began, and
  // whether the voice is telling us which word it's on.
  let span = { start: 0, end: 0, at: 0, heard: false };
  let finish!: () => void;
  const done = new Promise<void>((resolve) => {
    finish = () => {
      if (finished) return;
      finished = true;
      current = null;
      options.onEnd?.();
      resolve();
    };
  });

  const say = (start: number) => {
    while (start < text.length && /\s/.test(text[start])) start++;
    if (start >= text.length) { finish(); return; }
    const end = ends.find((e) => e > start) ?? text.length;
    from = start;
    span = { start, end, at: now(), heard: false };
    const utterance = makeUtterance(text.slice(start, end));
    utterance.lang = 'en-US';
    utterance.rate = options.rate;
    utterance.onstart = () => {
      if (current === utterance) span.at = now();
      if (!started) { started = true; options.onStart?.(); }
    };
    utterance.onboundary = (event) => {
      if (current !== utterance) return;
      if (event.name === 'word' || event.name === undefined) {
        span.heard = true;
        from = start + event.charIndex;
      }
    };
    // A cancel for a pause also fires end; only the utterance still current
    // and not on hold moves the read on.
    utterance.onend = utterance.onerror = () => {
      if (current === utterance && !holding) say(end);
    };
    current = utterance;
    synth.speak(utterance);
  };

  /** Where the voice had got to, when it never said. */
  const reckoned = () => {
    const spoken = ((now() - span.at) / 1000) * CHARS_PER_SECOND * options.rate;
    const at = Math.min(span.start + Math.floor(spoken), span.end - 1);
    return wordStart(text, Math.max(at, span.start), span.start);
  };

  say(0);
  return {
    done,
    pause() {
      if (finished || holding) return;
      holding = true;
      if (!span.heard) from = reckoned();
      synth.cancel();
    },
    resume() {
      if (finished || !holding) return;
      holding = false;
      say(from);
    },
    stop() {
      if (finished) return;
      holding = false;
      finish();
      synth.cancel();
    },
  };
}
