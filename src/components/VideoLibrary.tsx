import { useMemo } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { type VideoMode, readBest } from '../hooks/useVideoPractice';
import type { RecentVideo } from '../hooks/useVideoSource';
import { youtubeId } from '../lib/captions';
import { type SampleLevel, type VideoSample, VIDEO_SAMPLES } from '../data/videoSamples';

// The video tab before a video is open: one field that searches the samples or
// takes a YouTube link, what you had open lately, and every sample in one grid
// to narrow by kind and level.

type Kind = VideoSample['kind'];

export interface LibraryView {
  text: string;
  kind: Kind | null;
  level: SampleLevel | null;
  /** How many cards are out; "Show more" adds a page. */
  shown: number;
}
const PAGE = 24;
export const LIBRARY_START: LibraryView = { text: '', kind: null, level: null, shown: PAGE };

const KINDS: { id: Kind | null; icon: string; labelId: string }[] = [
  { id: null, icon: 'lucide:layout-grid', labelId: 'speaking.videoFilterAll' },
  { id: 'song', icon: 'lucide:music', labelId: 'speaking.videoSongs' },
  { id: 'talk', icon: 'lucide:mic-vocal', labelId: 'speaking.videoTalks' },
  { id: 'kids', icon: 'lucide:baby', labelId: 'speaking.videoKids' },
];
const LEVELS: { id: SampleLevel; dot: string }[] = [
  { id: 'easy', dot: 'bg-accent-green' },
  { id: 'medium', dot: 'bg-accent-orange' },
  { id: 'hard', dot: 'bg-accent-red' },
];
const DOT = Object.fromEntries(LEVELS.map((l) => [l.id, l.dot])) as Record<SampleLevel, string>;

/** The kinds taken in turn, so "All" opens on a mix rather than a wall of nursery rhymes. */
const MIXED: VideoSample[] = (() => {
  const piles = (['song', 'talk', 'kids'] as const).map((k) => VIDEO_SAMPLES.filter((v) => v.kind === k));
  const longest = Math.max(...piles.map((p) => p.length));
  return Array.from({ length: longest }, (_, i) => piles.flatMap((p) => p[i] ?? [])).flat();
})();

/** For matching: no case, accents or punctuation, so "beyonce" and "dont" find theirs. */
const plain = (s: string) => s.normalize('NFD').replace(/[^\p{L}\p{N}\s]/gu, '').toLowerCase();

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
const looksLikeLink = (s: string) => /^\s*(https?:|www\.|(m\.)?youtu)\S*$/i.test(s);
const chip = 'shrink-0 flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-bold transition-colors cursor-pointer';

/** `view` is held by the caller, so coming back from a video finds the list as it was left. */
export function VideoLibrary({ view, onView, recent, problem, onOpen }: {
  view: LibraryView;
  onView: (v: LibraryView) => void;
  recent: RecentVideo[];
  problem: string | null;
  onOpen: (raw: string, mode?: Exclude<VideoMode, 'practice'>) => void;
}) {
  const intl = useIntl();
  const { text, kind, level, shown } = view;
  const isLink = looksLikeLink(text);
  const query = isLink ? '' : plain(text).trim();
  // Any change of filter starts the list again from its first page.
  const change = (part: Partial<LibraryView>) => onView({ ...view, shown: PAGE, ...part });

  const found = useMemo(() => {
    const words = query.split(/\s+/).filter(Boolean);
    return MIXED.filter((v) => {
      if ((kind && v.kind !== kind) || (level && v.level !== level)) return false;
      const name = plain(`${v.title} ${v.by}`);
      return words.every((w) => name.includes(w));
    });
  }, [query, kind, level]);

  const searchLabel = intl.formatMessage({ id: 'speaking.videoPlaceholder' });

  return (
    <div>
      <form
        // A bare video id works too, but only when it isn't a title being looked for.
        onSubmit={(e) => { e.preventDefault(); if (isLink || (!found.length && youtubeId(text))) onOpen(text); }}
        className="flex items-center gap-3 h-14 pl-4 pr-2 rounded-2xl border-2 border-border bg-bg-card focus-within:border-accent-orange/60 transition-colors"
      >
        <Icon icon={isLink ? 'lucide:link' : 'lucide:search'} className="shrink-0 text-lg text-text-muted" />
        <input
          value={text}
          onChange={(e) => change({ text: e.target.value })}
          placeholder={searchLabel}
          aria-label={searchLabel}
          className="flex-1 min-w-0 h-full bg-transparent text-base text-text-primary placeholder:text-text-muted focus:outline-none"
        />
        {text && !isLink && (
          <button
            type="button"
            onClick={() => change({ text: '' })}
            aria-label={intl.formatMessage({ id: 'speaking.videoClear' })}
            className="shrink-0 w-10 h-10 flex items-center justify-center text-text-muted hover:text-text-primary cursor-pointer"
          >
            <Icon icon="lucide:x" />
          </button>
        )}
        {isLink && (
          <button type="submit" className="shrink-0 flex items-center gap-1.5 h-10 px-4 rounded-xl text-sm font-bold bg-accent-orange text-bg-primary hover:bg-accent-orange/90 transition-colors cursor-pointer">
            <Icon icon="lucide:play" />
            <FormattedMessage id="speaking.videoLoad" />
          </button>
        )}
      </form>
      {problem && <p role="alert" className="mt-2 px-1 text-sm text-accent-red">{problem}</p>}

      {recent.length > 0 && !query && (
        <section className="mt-6">
          <h2 className="mb-2.5 text-base font-display font-extrabold text-text-primary"><FormattedMessage id="speaking.videoRecent" /></h2>
          {/* One row at any width: it slides on a phone, running off the screen's edge. */}
          <div className="flex gap-3 overflow-x-auto snap-x scroll-px-4 -mx-4 px-4 [scrollbar-width:none] lg:mx-0 lg:px-0 lg:grid lg:grid-cols-6 lg:overflow-visible">
            {recent.map((r) => (
              <button key={r.id} onClick={() => onOpen(r.id)} title={r.title} className="group shrink-0 snap-start w-36 lg:w-auto min-w-0 flex flex-col text-left cursor-pointer">
                <Thumb id={r.id} className="rounded-xl" />
                <span className="mt-1.5 w-full text-xs font-bold text-text-secondary group-hover:text-text-primary truncate">{r.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] max-sm:-mx-4 max-sm:px-4 max-w-[100vw]">
          {KINDS.map((k) => {
            const on = kind === k.id;
            return (
              <button
                key={k.labelId}
                aria-pressed={on}
                onClick={() => change({ kind: k.id })}
                className={`${chip} ${on ? 'bg-accent-orange text-bg-primary' : 'bg-bg-card text-text-secondary hover:text-text-primary'}`}
              >
                <Icon icon={k.icon} />
                <FormattedMessage id={k.labelId} />
              </button>
            );
          })}
        </div>
        {/* A second tap lets a level go, so there's no "any level" to show. */}
        <div className="flex gap-1.5 max-sm:-ml-3">
          {LEVELS.map((l) => {
            const on = level === l.id;
            return (
              <button
                key={l.id}
                aria-pressed={on}
                onClick={() => change({ level: on ? null : l.id })}
                className={`${chip} ${on ? 'bg-bg-card text-text-primary ring-2 ring-inset ring-accent-orange' : 'text-text-secondary hover:bg-bg-card hover:text-text-primary'}`}
              >
                <span className={`w-2 h-2 rounded-full ${l.dot}`} />
                <FormattedMessage id={`speaking.videoLevel.${l.id}`} />
              </button>
            );
          })}
        </div>
      </div>

      {found.length ? (
        <div className="grid gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {found.slice(0, shown).map((v) => <SampleCard key={v.id} video={v} onOpen={onOpen} />)}
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-text-muted"><FormattedMessage id="speaking.videoNoneFound" /></p>
      )}

      {found.length > shown && (
        <button
          onClick={() => onView({ ...view, shown: shown + PAGE })}
          className="mt-8 mx-auto flex items-center gap-1.5 h-11 px-5 rounded-full text-sm font-bold bg-bg-card text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <FormattedMessage id="speaking.videoShowMore" />
          <Icon icon="lucide:chevron-down" />
        </button>
      )}
    </div>
  );
}

function Thumb({ id, className }: { id: string; className: string }) {
  return (
    <span className={`block w-full aspect-video overflow-hidden bg-bg-tertiary ${className}`}>
      <img src={thumb(id)} alt="" loading="lazy" className="w-full h-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105" />
    </span>
  );
}

/** A sample. Songs also start karaoke or a sing-along from the picture, and show their best. */
function SampleCard({ video: v, onOpen }: {
  video: VideoSample;
  onOpen: (id: string, mode?: Exclude<VideoMode, 'practice'>) => void;
}) {
  const intl = useIntl();
  const song = v.kind !== 'talk';
  const best = song ? readBest(v.id) : null;
  const sing = (mode: Exclude<VideoMode, 'practice'>, icon: string, labelId: string) => {
    const label = intl.formatMessage({ id: labelId });
    return (
      <button
        onClick={() => onOpen(v.id, mode)}
        title={label}
        aria-label={`${label}: ${v.title}`}
        className="w-9 h-9 rounded-full flex items-center justify-center bg-black/65 text-white hover:bg-accent-orange transition-colors cursor-pointer"
      >
        <Icon icon={icon} />
      </button>
    );
  };
  return (
    <div className="group relative min-w-0">
      <button onClick={() => onOpen(v.id)} className="w-full text-left cursor-pointer">
        <span className="relative block">
          <Thumb id={v.id} className="rounded-2xl" />
          {best !== null && (
            <span className="absolute top-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/65 text-white text-xs font-bold tabular-nums">
              <Icon icon="lucide:trophy" className="text-accent-yellow" />{best}%
            </span>
          )}
        </span>
        <span className="mt-2 text-sm font-bold leading-snug text-text-primary line-clamp-2">{v.title}</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-xs text-text-muted">
          <span
            role="img"
            aria-label={intl.formatMessage({ id: `speaking.videoLevel.${v.level}` })}
            title={intl.formatMessage({ id: `speaking.videoLevel.${v.level}` })}
            className={`shrink-0 w-2 h-2 rounded-full ${DOT[v.level]}`}
          />
          <span className="truncate">{v.by}</span>
        </span>
      </button>
      {/* Beside the card's button, not in it; laid over the picture's own 16:9 box. */}
      {song && (
        <div className="pointer-events-none absolute inset-x-0 top-0 aspect-video flex items-end justify-end gap-1.5 p-2 [&>button]:pointer-events-auto">
          {sing('line', 'lucide:list-music', 'speaking.videoModeKaraoke')}
          {sing('along', 'lucide:headphones', 'speaking.karaokeAlongMode')}
        </div>
      )}
    </div>
  );
}
