import { useCallback, useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { ApiError } from '../lib/api';
import { type CaptionLine, splitLongLines } from '../lib/captions';
import { type CaptionTrack, getCaptions } from '../lib/captionsApi';
import { VIDEO_SAMPLES } from '../data/videoSamples';

// The YouTube video being practised with and its captions, with no UI — the
// Speak page's video tab and the TV in the world's speaking room both open
// their videos through this, and share the list of recent ones.

export interface VideoSource {
  id: string;
  title: string;
  lines: CaptionLine[];
  track: CaptionTrack | null;
}

const RECENT_KEY = 'voca.videoShadow.recent';
const RECENT_MAX = 6;

export type RecentVideo = { id: string; title: string };
export function readRecent(): RecentVideo[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((r) => typeof r?.id === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}
function remember(r: RecentVideo) {
  try {
    const list = [r, ...readRecent().filter((x) => x.id !== r.id)].slice(0, RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch { /* private mode */ }
}
/** Off the list: opened again, it turned out to have no words to follow. */
function forget(id: string) {
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(readRecent().filter((x) => x.id !== id)));
  } catch { /* private mode */ }
}

export function useVideoSource() {
  const intl = useIntl();
  const [loading, setLoading] = useState(false);
  /** Why there are no lines yet — shown above the paste box. */
  const [problem, setProblem] = useState<string | null>(null);
  const [source, setSource] = useState<VideoSource | null>(null);
  const [pasting, setPasting] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  const abortRef = useRef<AbortController | null>(null);

  /** Open a video by id: its player at once, its lines when they come. */
  const load = useCallback(async (id: string) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    // A sample's or a recent video's title is known before YouTube answers —
    // and stays when it doesn't.
    const sample = VIDEO_SAMPLES.find((v) => v.id === id);
    const known = (sample ? `${sample.by} – ${sample.title}` : '') || readRecent().find((r) => r.id === id)?.title || '';
    setLoading(true);
    setProblem(null);
    setPasting(false);
    setSource({ id, title: known, lines: [], track: null });
    try {
      const res = await getCaptions(id, 'en', ac.signal);
      if (ac.signal.aborted) return;
      const title = res.video.title || known;
      setSource({ id, title, lines: splitLongLines(res.lines), track: res.track });
      // Only videos with words are worth coming back to.
      if (!res.lines.length) forget(id);
      else if (title) remember({ id, title });
      setRecent(readRecent());
      if (!res.lines.length) {
        setProblem(intl.formatMessage({ id: 'speaking.videoNoCaptions' }));
        setPasting(true);
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      setProblem(err instanceof ApiError && err.status !== 500
        ? err.message
        : intl.formatMessage({ id: 'speaking.videoFetchFailed' }));
      setPasting(true);
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
  }, [intl]);

  /** Back to the list, dropping a fetch still on its way. */
  const close = useCallback(() => {
    abortRef.current?.abort();
    setSource(null);
    setLoading(false);
    setPasting(false);
  }, []);
  useEffect(() => () => abortRef.current?.abort(), []);

  const takePasted = (lines: CaptionLine[]) => {
    if (!source) return;
    setSource({ ...source, lines: splitLongLines(lines), track: null });
    setProblem(null);
    setPasting(false);
  };

  return { source, loading, problem, setProblem, pasting, setPasting, recent, load, close, takePasted };
}
