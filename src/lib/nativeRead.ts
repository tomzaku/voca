/**
 * The device voice (speechSynthesis), readable with pause and resume. Its own
 * pause() can't be relied on: some browsers ignore it, and Chrome drops a
 * read left paused too long. So pausing cancels the speech and remembers the
 * word it had reached, and resuming speaks the rest from that word.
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

export function startNativeRead(
  synth: Synth,
  makeUtterance: MakeUtterance,
  text: string,
  options: { rate: number; onStart?: () => void; onEnd?: () => void },
): NativeRead {
  // Where the word being spoken starts, in `text`; resuming starts from it.
  let from = 0;
  let holding = false;
  let finished = false;
  let current: SpeechSynthesisUtterance | null = null;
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
    const utterance = makeUtterance(text.slice(start));
    utterance.lang = 'en-US';
    utterance.rate = options.rate;
    if (start === 0) utterance.onstart = () => options.onStart?.();
    utterance.onboundary = (event) => {
      if (event.name === 'word' || event.name === undefined) from = start + event.charIndex;
    };
    // A cancel for a pause also fires end; only the utterance still current
    // and not on hold ends the read.
    utterance.onend = utterance.onerror = () => {
      if (current === utterance && !holding) finish();
    };
    current = utterance;
    synth.speak(utterance);
  };

  say(0);
  return {
    done,
    pause() {
      if (finished || holding) return;
      holding = true;
      synth.cancel();
    },
    resume() {
      if (finished || !holding) return;
      holding = false;
      if (from >= text.length) finish();
      else say(from);
    },
    stop() {
      if (finished) return;
      holding = false;
      finish();
      synth.cancel();
    },
  };
}
