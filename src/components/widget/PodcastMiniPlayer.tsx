import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import type { Podcast } from '../../data/englishListening';
import { usePodcastPlayer } from '../../hooks/useEpisodePlayer';
import { splitSentences } from '../../lib/listeningRules';
import { clock } from '../../lib/podcastAudio';
import { glass } from './widgetStyles';

/** An episode in one sentence at a time: the line being said, a bar, and play. */
export function PodcastMiniPlayer({ podcast, onPlay, onFinish }: { podcast: Podcast; onPlay?: () => void; onFinish: () => void }) {
  const intl = useIntl();
  // Cut the way PodcastScript cuts it, so a recording's timings line up.
  const sentences = useMemo(() => podcast.script.split(/\n+/).flatMap(splitSentences), [podcast.script]);
  const [at, setAt] = useState(0);
  const player = usePodcastPlayer(sentences, () => { setAt(0); onFinish(); });
  if (player.index >= 0 && player.index !== at) setAt(player.index);
  const { recorded } = player;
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
      <p className={`flex-1 min-h-0 overflow-y-auto px-3 py-2 text-sm leading-relaxed ${glass.field}`}>
        {sentences[at]}
      </p>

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

      <div className="flex items-center justify-center gap-4">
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
