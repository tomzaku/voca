import { useEffect, useRef, useState } from 'react';
import { stopSpeaking } from '../lib/tts';

/** One take sounds at a time: a list of them would otherwise talk over itself. */
let sounding: HTMLAudioElement | null = null;

const real = (seconds: number) => Number.isFinite(seconds) && seconds > 0;

/**
 * Plays a recording the learner just made, and lets them jump around in it.
 *
 * Chrome's MediaRecorder writes no length into the file, so its duration reads
 * Infinity until the end has been reached. Jumping far past the end once makes
 * the browser find it; the take is then wound back before anyone hears it.
 */
export function useTakePlayer(url: string) {
  const ref = useRef<{ toggle: () => void; seek: (seconds: number) => void } | null>(null);
  // Kept with the url it's about, so a new take never shows the last one's time.
  const [state, setState] = useState({ url, playing: false, now: 0, total: 0 });

  useEffect(() => {
    const el = new Audio();
    let finding = false;
    let playWhenFound = false;
    let frame = 0;
    const update = (part: Partial<typeof state>) =>
      setState((s) => ({ ...(s.url === url ? s : { playing: false, now: 0, total: 0 }), ...part, url }));
    const play = () => {
      stopSpeaking();
      if (sounding !== el) sounding?.pause();
      sounding = el;
      void el.play().catch(() => { /* paused before it began, or refused: the button still says play */ });
    };
    // `timeupdate` comes four times a second, which makes a short take's bar jump.
    const follow = () => { update({ now: el.currentTime }); frame = requestAnimationFrame(follow); };

    el.onloadedmetadata = () => {
      if (real(el.duration)) { update({ total: el.duration }); return; }
      finding = true;
      el.currentTime = Number.MAX_SAFE_INTEGER;
    };
    el.ondurationchange = () => { if (!finding && real(el.duration)) update({ total: el.duration }); };
    el.onseeked = () => {
      if (!finding) return;
      finding = false;
      update({ total: real(el.duration) ? el.duration : el.currentTime });
      el.currentTime = 0;
      if (playWhenFound) play();
    };
    el.onplay = () => { cancelAnimationFrame(frame); update({ playing: true }); follow(); };
    el.onpause = () => { cancelAnimationFrame(frame); update({ playing: false, now: el.currentTime }); };
    el.preload = 'metadata';
    el.src = url;

    ref.current = {
      toggle: () => {
        if (finding) playWhenFound = !playWhenFound;
        else if (el.paused) play();
        else el.pause();
      },
      seek: (seconds) => {
        if (finding) return;
        el.currentTime = seconds;
        update({ now: seconds });
      },
    };
    return () => {
      ref.current = null;
      cancelAnimationFrame(frame);
      el.onloadedmetadata = el.ondurationchange = el.onseeked = el.onplay = el.onpause = null;
      el.pause();
      el.removeAttribute('src');
      if (sounding === el) sounding = null;
    };
  }, [url]);

  const { playing, now, total } = state.url === url ? state : { playing: false, now: 0, total: 0 };
  return {
    playing,
    now: Math.min(now, total || now),
    /** 0 until the browser knows how long it is. */
    total,
    toggle: () => ref.current?.toggle(),
    seek: (seconds: number) => ref.current?.seek(seconds),
  };
}
