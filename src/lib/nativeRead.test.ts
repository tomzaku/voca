import { describe, expect, it, vi } from 'vitest';
import { startNativeRead } from './nativeRead';

type FakeUtterance = {
  text: string;
  lang?: string;
  rate?: number;
  onstart?: () => void;
  onboundary?: (e: { name?: string; charIndex: number }) => void;
  onend?: () => void;
  onerror?: () => void;
};

/** A speechSynthesis that records what it was asked to say; cancel ends the current utterance. */
function fakeSynth() {
  const spoken: FakeUtterance[] = [];
  let current: FakeUtterance | null = null;
  return {
    spoken,
    speak: (u: FakeUtterance) => { spoken.push(u); current = u; },
    cancel: () => { const u = current; current = null; u?.onend?.(); },
    reach: (charIndex: number) => current?.onboundary?.({ name: 'word', charIndex }),
    end: () => { const u = current; current = null; u?.onend?.(); },
  };
}

const start = (synth: ReturnType<typeof fakeSynth>, text: string, onEnd = vi.fn(), now = () => 0) =>
  startNativeRead(
    synth as unknown as SpeechSynthesis,
    (t) => ({ text: t }) as unknown as SpeechSynthesisUtterance,
    text,
    { rate: 1, onEnd, now },
  );

describe('startNativeRead', () => {
  it('resumes from the word it had reached, not from the beginning', () => {
    const synth = fakeSynth();
    const read = start(synth, 'The quick brown fox jumps');
    synth.reach(10); // "brown"
    read.pause();
    read.resume();
    expect(synth.spoken.map((u) => u.text)).toEqual(['The quick brown fox jumps', 'brown fox jumps']);
  });

  it('a pause does not end the read, even though cancelling fires end', async () => {
    const synth = fakeSynth();
    const onEnd = vi.fn();
    const read = start(synth, 'Hello there', onEnd);
    read.pause();
    expect(onEnd).not.toHaveBeenCalled();
    read.resume();
    synth.end();
    await read.done;
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('counts positions across a second pause from the resumed text', () => {
    const synth = fakeSynth();
    const read = start(synth, 'one two three four');
    synth.reach(4); // "two"
    read.pause();
    read.resume(); // "two three four"
    synth.reach(4); // "three", 8 in the whole text
    read.pause();
    read.resume();
    expect(synth.spoken[synth.spoken.length - 1]?.text).toBe('three four');
  });

  it('stopping while paused ends the read once', async () => {
    const synth = fakeSynth();
    const onEnd = vi.fn();
    const read = start(synth, 'Hello there', onEnd);
    read.pause();
    read.stop();
    await read.done;
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('reads a sentence at a time, and ends after the last', async () => {
    const synth = fakeSynth();
    const onEnd = vi.fn();
    const read = start(synth, 'First one. Second one!', onEnd);
    synth.end();
    synth.end();
    await read.done;
    expect(synth.spoken.map((u) => u.text)).toEqual(['First one. ', 'Second one!']);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });

  it('a voice that never reports words resumes near where it was, not from the top', () => {
    const synth = fakeSynth();
    let clock = 0;
    const read = start(synth, 'First one. The quick brown fox jumps over the lazy dog.', vi.fn(), () => clock);
    synth.end(); // into the second sentence, at 0s
    clock = 1000; // ~12 characters in: "The quick br|own"
    read.pause();
    read.resume();
    expect(synth.spoken[synth.spoken.length - 1]?.text).toBe('brown fox jumps over the lazy dog.');
  });

  it('paused at once, a voice that never reports words restarts only its sentence', () => {
    const synth = fakeSynth();
    const read = start(synth, 'First one. Second one.');
    synth.end();
    read.pause();
    read.resume();
    expect(synth.spoken.map((u) => u.text)).toEqual(['First one. ', 'Second one.', 'Second one.']);
  });
});
