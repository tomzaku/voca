import { describe, expect, it } from 'vitest';
import { createPauseGate } from './speechPause';

const settled = async (promise: Promise<unknown>) => {
  let done = false;
  void promise.then(() => { done = true; });
  await Promise.resolve();
  await Promise.resolve();
  return done;
};

describe('createPauseGate', () => {
  it('lets the next sentence play straight away when not paused', async () => {
    expect(await settled(createPauseGate().untilResumed())).toBe(true);
  });

  it('holds the next sentence while paused, even if it was ready, until resume', async () => {
    const gate = createPauseGate();
    gate.pause();
    const next = gate.untilResumed();
    expect(await settled(next)).toBe(false);
    gate.resume();
    expect(await settled(next)).toBe(true);
  });

  it('lets a read stopped while paused finish instead of waiting forever', async () => {
    const gate = createPauseGate();
    gate.pause();
    const next = gate.untilResumed();
    gate.stop();
    expect(await settled(next)).toBe(true);
    expect(gate.isPaused()).toBe(false);
  });
});
