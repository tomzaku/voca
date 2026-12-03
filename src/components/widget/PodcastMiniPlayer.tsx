import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import type { Podcast } from '../../data/englishListening';
import { usePodcastPlayer } from '../../hooks/useEpisodePlayer';
import { splitSentences } from '../../lib/listeningRules';
import { clock } from '../../lib/podcastAudio';

/** An episode in one sentence at a time: the line being said, a bar, and play. */
export function PodcastMiniPlayer({ podcast, onFinish }: { podcast: Podcast; onFinish: () => void }) {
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
  const toggle = () => (player.running ? player.stop() : player.playFrom(at));
  const playLabel = intl.formatMessage({ id: player.running ? 'word.stopReading' : player.loading ? 'word.generatingAudio' : 'word.readAloud' });
  const small = 'w-9 h-9 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary cursor-pointer';

  return (
    <div className="flex-1 flex flex-col gap-3 min-h-0">
      <p className="flex-1 min-h-0 overflow-y-auto rounded-2xl bg-bg-tertiary/60 px-4 py-3 text-[15px] leading-relaxed text-text-primary">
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
          className={`h-2 rounded-full bg-bg-tertiary overflow-hidden ${recorded ? 'cursor-pointer' : ''}`}
        >
          <div className="h-full rounded-full bg-accent-purple transition-[width]" style={{ width: `${Math.min(100, progress * 100)}%` }} />
        </div>
        <div className="flex justify-between text-[11px] tabular-nums text-text-muted">
          <span>{recorded ? clock(player.time) : `${at + 1} / ${sentences.length}`}</span>
          <span>{recorded ? clock(recorded.duration) : podcast.duration}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 pb-1">
        <button type="button" onClick={() => jump(-1)} className={small} aria-label={intl.formatMessage({ id: 'widget.previousSentence' })}>
          <Icon icon="lucide:skip-back" width={18} />
        </button>
        <button
          type="button"
          onClick={toggle}
          title={playLabel}
          aria-label={playLabel}
          className="btn-3d w-14 h-14 !rounded-full flex items-center justify-center text-white bg-accent-purple cursor-pointer"
        >
          <Icon icon={player.running ? 'lucide:pause' : player.loading ? 'lucide:loader-circle' : 'lucide:play'} width={24} className={player.loading ? 'animate-spin' : ''} />
        </button>
        <button type="button" onClick={() => jump(1)} className={small} aria-label={intl.formatMessage({ id: 'widget.nextSentence' })}>
          <Icon icon="lucide:skip-forward" width={18} />
        </button>
      </div>
    </div>
  );
}
