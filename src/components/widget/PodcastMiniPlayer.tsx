import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import type { Podcast } from '../../data/englishListening';
import { usePodcastPlayer } from '../../hooks/useEpisodePlayer';
import { splitSentences } from '../../lib/listeningRules';
import { clock } from '../../lib/podcastAudio';
import { loadTranslation, setTranslationPref, translationFolder, translationPref } from '../../lib/podcastTranslation';
import { glass } from './widgetStyles';

/**
 * An episode as its script: the line being said in full white, the lines
 * around it dimmed, so a taller card simply shows more of them — and, with
 * Translation on, the current line's translation under it (as PodcastScript).
 */
export function PodcastMiniPlayer({ podcast, onPlay, onFinish }: { podcast: Podcast; onPlay?: () => void; onFinish: () => void }) {
  const intl = useIntl();
  // Cut the way PodcastScript cuts it, so a recording's timings line up.
  const sentences = useMemo(() => podcast.script.split(/\n+/).flatMap(splitSentences), [podcast.script]);
  const [at, setAt] = useState(0);
  const player = usePodcastPlayer(sentences, () => { setAt(0); onFinish(); });
  if (player.index >= 0 && player.index !== at) setAt(player.index);
  const { recorded } = player;

  const folder = translationFolder(podcast.id);
  const [translate, setTranslate] = useState(translationPref);
  const [lines, setLines] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    if (!folder || !translate || lines) return;
    let live = true;
    void loadTranslation(folder, podcast.id).then((t) => { if (live) setLines(t); });
    return () => { live = false; };
  }, [folder, translate, podcast.id, lines]);
  const toggleTranslate = () => { setTranslate(!translate); setTranslationPref(!translate); };
  const translation = folder && translate && lines ? lines[sentences[at]] : undefined;

  // Keep the line being said in the middle of the script box. By hand, not
  // scrollIntoView: that would scroll the page around the widget too.
  const box = useRef<HTMLDivElement>(null);
  const current = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const b = box.current, c = current.current;
    if (b && c) b.scrollTo({ top: c.offsetTop - b.clientHeight / 2 + c.clientHeight / 2, behavior: 'smooth' });
  }, [at, translation]);
  const progress = recorded ? player.time / recorded.duration : at / Math.max(1, sentences.length - 1);

  const jump = (by: number) => {
    const i = Math.min(sentences.length - 1, Math.max(0, at + by));
    setAt(i);
    if (player.running) player.playFrom(i);
  };
  const toggle = () => {
    if (player.running) return player.stop();
    onPlay?.();
    player.playFrom(at);
  };
  const playLabel = intl.formatMessage({ id: player.running ? 'word.stopReading' : player.loading ? 'word.generatingAudio' : 'word.readAloud' });

  return (
    <div className="flex-1 flex flex-col gap-3 min-h-0">
      <div ref={box} className={`relative flex-1 min-h-0 overflow-y-auto px-3 py-2 ${glass.field}`}>
        {sentences.map((line, i) => (
          <p
            key={i}
            ref={i === at ? current : undefined}
            onClick={() => { setAt(i); if (player.running) player.playFrom(i); }}
            className={`py-0.5 text-sm leading-relaxed cursor-pointer transition-colors ${i === at ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
          >
            {line}
            {i === at && translation && <span className="block text-[12px] italic text-white/70">{translation}</span>}
          </p>
        ))}
      </div>

      <div className="space-y-1">
        <div
          role="slider"
          aria-label={intl.formatMessage({ id: 'listening.fullScript' })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          onPointerDown={(e) => {
            if (!recorded) return;
            const box = e.currentTarget.getBoundingClientRect();
            player.playAt(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * recorded.duration);
          }}
          className={`h-1.5 rounded-full bg-white/15 overflow-hidden ${recorded ? 'cursor-pointer' : ''}`}
        >
          <div className="h-full rounded-full bg-white transition-[width]" style={{ width: `${Math.min(100, progress * 100)}%` }} />
        </div>
        <div className="flex justify-between text-[11px] tabular-nums text-white/65">
          <span>{recorded ? clock(player.time) : `${at + 1} / ${sentences.length}`}</span>
          <span>{recorded ? clock(recorded.duration) : podcast.duration}</span>
        </div>
      </div>

      <div className="relative flex items-center justify-center gap-4">
        {folder && (
          <button
            type="button"
            onClick={toggleTranslate}
            aria-pressed={translate}
            title={intl.formatMessage({ id: 'listening.translation' })}
            aria-label={intl.formatMessage({ id: 'listening.translation' })}
            className={`absolute left-0 ${glass.tool} ${translate ? 'bg-white/20 !text-white' : ''}`}
          >
            <Icon icon="lucide:languages" width={16} />
          </button>
        )}
        <button type="button" onClick={() => jump(-1)} className={glass.tool} aria-label={intl.formatMessage({ id: 'widget.previousSentence' })}>
          <Icon icon="lucide:skip-back" width={18} />
        </button>
        <button
          type="button"
          onClick={toggle}
          title={playLabel}
          aria-label={playLabel}
          className="w-11 h-11 rounded-full flex items-center justify-center bg-white/20 hover:bg-white/30 cursor-pointer transition-colors"
        >
          <Icon icon={player.running ? 'lucide:pause' : player.loading ? 'lucide:loader-circle' : 'lucide:play'} width={20} className={player.loading ? 'animate-spin' : ''} />
        </button>
        <button type="button" onClick={() => jump(1)} className={glass.tool} aria-label={intl.formatMessage({ id: 'widget.nextSentence' })}>
          <Icon icon="lucide:skip-forward" width={18} />
        </button>
      </div>
    </div>
  );
}
