import { useEffect, useRef, useState } from 'react';
import { FATAL_ERRORS, joinResults, liveRecognition, type LiveRecognition } from '../../lib/liveSpeech';

// Development only, while captions in the Mac app are looked into.
const debug = (...args: unknown[]) => { if (import.meta.env.DEV) console.warn(...args); };

/** Longest caption sent: recognition sessions can run on for a while. */
const CAPTION_MAX = 280;
export const clip = (t: string) => (t.length > CAPTION_MAX ? '…' + t.slice(-CAPTION_MAX) : t);

/** Live captions of your own voice while `on`, each one also handed to
 *  `share` in full (`clip` it to send). Recognition sessions end on their own after a pause, so a new one
 *  starts while still wanted; a fatal error (no permission, no support) stops
 *  trying. Interim words are sent at most every 400ms — the link is a
 *  broadcast channel, not a data channel. */
export function useCallCaptions(on: boolean, share: (text: string) => void) {
  const [mine, setMine] = useState('');
  // Recognition refused for good (no permission, no service): said, rather than an empty caption.
  const [failed, setFailed] = useState(false);
  const shareRef = useRef(share);
  useEffect(() => { shareRef.current = share; });
  const supported = liveRecognition() !== null;

  useEffect(() => {
    const Rec = liveRecognition();
    debug('[voca] captions:', on ? 'wanted' : 'off', Rec ? 'recognition available' : 'NO recognition');
    if (!on || !Rec) return;
    let alive = true, rec: LiveRecognition | null = null, lastSent = 0, pending = '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    const flush = () => { timer = undefined; lastSent = Date.now(); shareRef.current(pending); };
    const send = (text: string, final: boolean) => {
      pending = text;
      if (final || Date.now() - lastSent > 400) { clearTimeout(timer); flush(); }
      else if (!timer) timer = setTimeout(flush, 400 - (Date.now() - lastSent));
    };
    const begin = () => {
      if (!alive) return;
      rec = new Rec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';
      rec.onresult = (e) => {
        const text = joinResults(e.results);
        debug('[voca] captions heard:', text.slice(-60));
        const last = e.results[e.results.length - 1];
        setMine(clip(text));
        send(text, !!last?.isFinal);
      };
      rec.onerror = (e) => {
        debug('[voca] captions error:', e.error);
        if (!FATAL_ERRORS.has(e.error)) return;
        alive = false;
        console.warn('[voca] captions stopped:', e.error);
        setFailed(true);
      };
      rec.onend = () => { debug('[voca] captions session ended'); if (alive) setTimeout(begin, 250); };
      try { rec.start(); } catch (err) { alive = false; console.warn('[voca] captions could not start:', err); setFailed(true); }
    };
    begin();
    return () => { alive = false; clearTimeout(timer); rec?.abort(); };
  }, [on]);

  return { mine, supported: supported && !failed };
}
