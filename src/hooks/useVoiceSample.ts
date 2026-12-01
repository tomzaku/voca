import { useCallback, useEffect, useRef, useState } from 'react';
import { AUDIO_CDN } from '../lib/speechCache';
import { voiceSampleKey, type SampleEngine } from '../lib/voiceSamples';

/**
 * Plays a voice's pre-recorded sample (src/lib/voiceSamples.ts) from the CDN —
 * a plain <audio>, no TTS model involved, so it starts at once. One sample at
 * a time; toggling the one playing stops it.
 */
export function useVoiceSample(engine: SampleEngine) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(null);
  }, []);

  const toggle = useCallback((voiceId: string) => {
    const same = playing === voiceId;
    stop();
    if (same) return;
    const audio = new Audio(`${AUDIO_CDN}/${voiceSampleKey(engine, voiceId)}`);
    audioRef.current = audio;
    const done = () => { if (audioRef.current === audio) stop(); };
    audio.onended = done;
    audio.onerror = done;
    setPlaying(voiceId);
    audio.play().catch(done);
  }, [engine, playing, stop]);

  useEffect(() => stop, [stop, engine]);

  return { playing, toggle, stop };
}
