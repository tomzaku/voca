import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearPrepared, prepareClip, preparedKey, takePrepared } from './preparedSpeech';

const key = (text: string, speed = 1) => preparedKey({ engine: 'kokoro', voice: 'af_heart', speed, text });

describe('preparedSpeech', () => {
  beforeEach(() => clearPrepared());

  it('answering while the clip is still being made waits for that one, not a second synthesis', async () => {
    let finish!: (b: Blob) => void;
    const make = vi.fn(() => new Promise<Blob>((r) => { finish = r; }));
    prepareClip(key('gaudy'), make);
    prepareClip(key('gaudy'), make);
    const pending = takePrepared(key('gaudy'));
    const blob = new Blob(['x']);
    finish(blob);
    expect(await pending).toBe(blob);
    expect(make).toHaveBeenCalledTimes(1);
  });

  it('a changed speed setting misses rather than playing the old clip', () => {
    prepareClip(key('gaudy', 1), async () => new Blob());
    expect(takePrepared(key('gaudy', 1.2))).toBeNull();
  });

  it('a failed synthesis is dropped so the read makes its own', async () => {
    prepareClip(key('gaudy'), async () => { throw new Error('model failed'); });
    expect(await takePrepared(key('gaudy'))).toBeNull();
    expect(takePrepared(key('gaudy'))).toBeNull();
  });

  it('keeps only the most recent few words', () => {
    for (let i = 0; i < 20; i++) prepareClip(key(`w${i}`), async () => new Blob());
    expect(takePrepared(key('w0'))).toBeNull();
    expect(takePrepared(key('w19'))).not.toBeNull();
  });
});
