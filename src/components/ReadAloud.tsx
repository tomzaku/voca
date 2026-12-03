import { useState, useCallback, useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';
import { speakText, stopSpeaking, pauseSpeaking, resumeSpeaking, preloadTts } from '../lib/tts';

interface ReadAloudProps {
  text: string;
}

export function ReadAloud({ text }: ReadAloudProps) {
  const intl = useIntl();
  const [state, setState] = useState<'idle' | 'loading' | 'playing' | 'paused'>('idle');
  const mountedRef = useRef(true);

  useEffect(() => {
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(() => preloadTts(), { timeout: 3000 });
      return () => cancelIdleCallback(id);
    } else {
      const id = setTimeout(() => preloadTts(), 3000);
      return () => clearTimeout(id);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    stopSpeaking();
    setState('idle');
  }, [text]);

  const stop = useCallback(() => {
    stopSpeaking();
    setState('idle');
  }, []);

  // One button: read, pause, carry on. Still making the audio, it cancels instead.
  const speak = useCallback(async () => {
    if (state === 'loading') { stop(); return; }
    if (state === 'playing') { pauseSpeaking(); setState('paused'); return; }
    if (state === 'paused') { resumeSpeaking(); setState('playing'); return; }

    setState('loading');

    try {
      await speakText(text, {
        onStart: () => { if (mountedRef.current) setState('playing'); },
        onEnd: () => { if (mountedRef.current) setState('idle'); },
      });
    } catch {
      // ignore
    } finally {
      if (mountedRef.current) setState('idle');
    }
  }, [text, state, stop]);

  const label =
    state === 'playing' ? 'word.pauseReading'
      : state === 'paused' ? 'word.resumeReading'
        : state === 'loading' ? 'word.generatingAudio'
          : 'word.readAloud';
  const active = state === 'playing' || state === 'paused';

  return (
    <span className="inline-flex items-center gap-1">
      <button
        onClick={speak}
        className={`w-7 h-7 rounded-md flex items-center justify-center border transition-all cursor-pointer ${
          active
            ? 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/20 hover:bg-accent-cyan/20'
            : state === 'loading'
              ? 'bg-accent-cyan/5 text-accent-cyan/60 border-accent-cyan/10'
              : 'bg-bg-tertiary text-text-muted border-border hover:text-accent-cyan hover:border-accent-cyan/30'
        }`}
        title={intl.formatMessage({ id: label })}
        aria-label={intl.formatMessage({ id: label })}
      >
        {state === 'loading' ? (
          <svg width="12" height="12" viewBox="0 0 24 24" className="animate-spin" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 2a10 10 0 0 1 10 10" />
          </svg>
        ) : state === 'playing' ? (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <rect x="1" y="0" width="3" height="10" rx="1" />
            <rect x="6" y="0" width="3" height="10" rx="1" />
          </svg>
        ) : state === 'paused' ? (
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <path d="M2 0.8v8.4a.6.6 0 0 0 .9.5l6.6-4.2a.6.6 0 0 0 0-1L2.9.3A.6.6 0 0 0 2 .8z" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>
      {active && (
        <button
          onClick={stop}
          className="w-7 h-7 rounded-md flex items-center justify-center border transition-all cursor-pointer bg-bg-tertiary text-text-muted border-border hover:text-accent-cyan hover:border-accent-cyan/30"
          title={intl.formatMessage({ id: 'word.stopReading' })}
          aria-label={intl.formatMessage({ id: 'word.stopReading' })}
        >
          <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor">
            <rect x="0" y="0" width="10" height="10" rx="1" />
          </svg>
        </button>
      )}
    </span>
  );
}
