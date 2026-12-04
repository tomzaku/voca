import { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { comprehensionClips, type ComprehensionClip } from '../../data/englishListening';
import { useComprehensionProgress } from '../../hooks/useListeningProgress';
import { ListeningQuiz } from './WidgetListeningQuiz';
import { pickItem } from './pickQuizItem';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

/**
 * Listening Comprehension in the card: one clip, heard and answered. Checking
 * the answers is the session — it records the score in the same store the
 * Listen page's Comprehension tab reads, and ticks today's plan.
 */
export function WidgetComprehension() {
  const intl = useIntl();
  const onChecked = usePlanTick('comprehension');
  const done = useComprehensionProgress((s) => s.questions);
  const [clip, setClip] = useState(() => (comprehensionClips.length ? pickItem(comprehensionClips, done) : undefined));
  if (!clip) return <p className={glass.muted}>{intl.formatMessage({ id: 'listening.noClips' })}</p>;
  // Keyed by clip: a new one starts with no answers and stops the audio.
  return <Clip key={clip.id} clip={clip} onChecked={onChecked} onNext={() => setClip(pickItem(comprehensionClips, done, clip.id))} />;
}

function Clip({ clip, onChecked, onNext }: { clip: ComprehensionClip; onChecked: () => void; onNext: () => void }) {
  const intl = useIntl();
  const lines = useMemo(() => [{ text: clip.script }], [clip.script]);
  return (
    <ListeningQuiz
      item={clip}
      store={useComprehensionProgress}
      meta={`${clip.level} · ${clip.duration} · ${intl.formatMessage({ id: 'listening.questionCount' }, { count: clip.questions.length })}`}
      lines={lines}
      path="/listening?tab=comprehension"
      nextLabelId="listening.nextClipTitle"
      onChecked={onChecked}
      onNext={onNext}
    />
  );
}
