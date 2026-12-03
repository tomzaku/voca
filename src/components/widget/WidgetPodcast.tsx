import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { podcasts } from '../../data/englishListening';
import { useListeningProgress } from '../../hooks/useListeningProgress';
import { topicIcon } from '../../lib/podcastTopics';
import { PodcastMiniPlayer } from './PodcastMiniPlayer';
import { openInVoca } from './widgetBridge';

/** A podcast episode to play, starting at the first one you haven't listened to. */
export function WidgetPodcast() {
  const intl = useIntl();
  const listened = useListeningProgress((s) => s.questions);
  const markPracticed = useListeningProgress((s) => s.markPracticed);
  const [index, setIndex] = useState(() => Math.max(0, podcasts.findIndex((p) => !listened[p.id]?.count)));
  const episode = podcasts[index];
  if (!episode) return <p className="text-sm text-text-muted">{intl.formatMessage({ id: 'listening.noPodcasts' })}</p>;

  const done = !!listened[episode.id]?.count;
  const arrow = (by: number, icon: string, labelId: string) => (
    <button
      type="button"
      onClick={() => setIndex((index + by + podcasts.length) % podcasts.length)}
      title={intl.formatMessage({ id: labelId })}
      aria-label={intl.formatMessage({ id: labelId })}
      className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary cursor-pointer"
    >
      <Icon icon={icon} width={16} />
    </button>
  );

  return (
    <div className="h-full flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center bg-accent-purple/15 text-accent-purple">
          <Icon icon={topicIcon(episode.topic)} width={20} />
        </span>
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={() => openInVoca('/listening')}
            className="block w-full text-left text-sm font-bold text-text-primary truncate hover:text-accent-cyan cursor-pointer"
          >
            {episode.title}
          </button>
          <p className="flex items-center gap-1 text-[11px] text-text-muted">
            {episode.level} · {episode.duration}
            {done && (
              <span className="flex items-center gap-0.5 text-accent-green">
                · <Icon icon="lucide:check" width={11} /> {intl.formatMessage({ id: 'listening.statusListened' })}
              </span>
            )}
          </p>
        </div>
        {arrow(-1, 'lucide:chevron-left', 'widget.previousEpisode')}
        {arrow(1, 'lucide:chevron-right', 'widget.nextEpisode')}
      </div>
      <PodcastMiniPlayer
        key={episode.id}
        podcast={episode}
        onFinish={() => { if (!done) markPracticed(episode.id); }}
      />
    </div>
  );
}
