/**
 * Pausing a read. The clip playing pauses in place (its <audio> keeps the
 * position); this gate holds the clip after it, so a read paused between two
 * sentences, or while the next one is still being made, doesn't carry on.
 */
export function createPauseGate() {
  let paused = false;
  let waiters: Array<() => void> = [];
  const release = () => {
    const ready = waiters;
    waiters = [];
    ready.forEach((resolve) => resolve());
  };
  return {
    isPaused: () => paused,
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
      release();
    },
    /** A stopped read must not wait for a resume that never comes. */
    stop() {
      paused = false;
      release();
    },
    /** Resolves at once when not paused, else on resume or stop. */
    untilResumed(): Promise<void> {
      if (!paused) return Promise.resolve();
      return new Promise((resolve) => waiters.push(resolve));
    },
  };
}
