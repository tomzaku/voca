import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { podcasts } from '../../data/englishListening';
import { useListeningProgress } from '../../hooks/useListeningProgress';
import { topicIcon } from '../../lib/podcastTopics';
import { PodcastMiniPlayer } from './PodcastMiniPlayer';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

/** A podcast episode to play, starting at the first one you haven't listened to. */
export function WidgetPodcast() {
  const intl = useIntl();
  const listened = useListeningProgress((s) => s.questions);
  const markPracticed = useListeningProgress((s) => s.markPracticed);
  const tickPlan = usePlanTick('podcast');
  const [index, setIndex] = useState(() => Math.max(0, podcasts.findIndex((p) => !listened[p.id]?.count)));
  const episode = podcasts[index];
  if (!episode) return <p className={glass.muted}>{intl.formatMessage({ id: 'listening.noPodcasts' })}</p>;

  const done = !!listened[episode.id]?.count;
  const arrow = (by: number, icon: string, labelId: string) => (
    <button
      type="button"
      onClick={() => setIndex((index + by + podcasts.length) % podcasts.length)}
      title={intl.formatMessage({ id: labelId })}
      aria-label={intl.formatMessage({ id: labelId })}
      className={`shrink-0 ${glass.tool}`}
    >
      <Icon icon={icon} width={16} />
    </button>
  );

  return (
    <div className="h-full flex flex-col gap-2.5">
      <div className="flex items-center gap-2">
        <Icon icon={topicIcon(episode.topic)} width={20} className="shrink-0 text-white/75" />
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={() => openInVoca('/listening')}
            className="block w-full text-left text-sm font-medium truncate hover:underline underline-offset-[3px] cursor-pointer"
          >
            {episode.title}
          </button>
          <p className="flex items-center gap-1 text-xs text-white/65">
            {episode.level} · {episode.duration}
            {done && (
              <>
                {' · '}
                <Icon icon="lucide:check" width={11} />
                {intl.formatMessage({ id: 'listening.statusListened' })}
              </>
            )}
          </p>
        </div>
        {arrow(-1, 'lucide:chevron-left', 'widget.previousEpisode')}
        {arrow(1, 'lucide:chevron-right', 'widget.nextEpisode')}
      </div>
      <PodcastMiniPlayer
        key={episode.id}
        podcast={episode}
        // Pressing play is today's podcast session, as opening the page is in the app.
        onPlay={tickPlan}
        onFinish={() => { if (!done) markPracticed(episode.id); }}
      />
    </div>
  );
}
