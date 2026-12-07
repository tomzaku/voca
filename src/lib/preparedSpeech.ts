/**
 * Clips an on-device voice (Kokoro, Piper) made before anyone asked for them,
 * so a word read the moment an answer is picked plays at once instead of
 * waiting seconds on the model. Keyed by everything that changes the audio —
 * engine, voice, speed, pronunciation, text — so a changed setting misses.
 * Shared as the promise: a read that arrives while its clip is still being
 * made waits for that one rather than queueing a second synthesis.
 */
const MAX_PREPARED = 8;
const prepared = new Map<string, Promise<Blob | null>>();

export function preparedKey(parts: { engine: string; voice: string; speed: number; text: string; phonemes?: string }): string {
  return [parts.engine, parts.voice, parts.speed, parts.phonemes ?? '', parts.text].join('|');
}

/** Start making a clip unless one is already made or on its way. */
export function prepareClip(key: string, make: () => Promise<Blob>): void {
  if (prepared.has(key)) return;
  const pending = make().catch(() => {
    if (prepared.get(key) === pending) prepared.delete(key);
    return null;
  });
  prepared.set(key, pending);
  while (prepared.size > MAX_PREPARED) prepared.delete(prepared.keys().next().value!);
}

/** The clip made ahead for `key`, or null when there isn't one (or making it failed). */
export function takePrepared(key: string): Promise<Blob | null> | null {
  return prepared.get(key) ?? null;
}

export function clearPrepared(): void {
  prepared.clear();
}
