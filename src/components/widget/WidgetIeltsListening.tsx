import { useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { ieltsListeningSections, type IeltsListeningSection } from '../../data/englishListening';
import { useIeltsListeningProgress } from '../../hooks/useListeningProgress';
import { assignVoices } from '../../lib/listeningRules';
import { RECORDING_VOICES } from '../../lib/tts';
import { ListeningQuiz } from './WidgetListeningQuiz';
import { pickItem } from './pickQuizItem';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

/**
 * IELTS Listening in the card: one section (one part of the test, its own
 * recording and questions) — the unit the Listen page's IELTS bank is made
 * of, so checking it records there too and ticks today's plan. The rest of
 * the sections are a link away.
 */
export function WidgetIeltsListening() {
  const intl = useIntl();
  const onChecked = usePlanTick('ielts-listening');
  const done = useIeltsListeningProgress((s) => s.questions);
  const [section, setSection] = useState(() => (ieltsListeningSections.length ? pickItem(ieltsListeningSections, done) : undefined));
  if (!section) return <p className={glass.muted}>{intl.formatMessage({ id: 'listening.noSections' })}</p>;
  return (
    <Section
      key={section.id}
      s={section}
      onChecked={onChecked}
      onNext={() => setSection(pickItem(ieltsListeningSections, done, section.id))}
    />
  );
}

function Section({ s, onChecked, onNext }: { s: IeltsListeningSection; onChecked: () => void; onNext: () => void }) {
  const intl = useIntl();
  // The same voice per speaker as the page's PlaySequence, so it sounds the same.
  const lines = useMemo(() => {
    const voice = assignVoices(s.transcript.map((l) => l.speaker), RECORDING_VOICES);
    return s.transcript.map((l) => ({ text: l.text, speaker: l.speaker, voice: voice[l.speaker] }));
  }, [s.transcript]);
  return (
    <ListeningQuiz
      item={s}
      store={useIeltsListeningProgress}
      meta={`${s.duration} · ${intl.formatMessage({ id: 'listening.questionCount' }, { count: s.questions.length })}`}
      intro={s.description}
      lines={lines}
      path="/listening?tab=ielts"
      nextLabelId="listening.nextSectionTitle"
      onChecked={onChecked}
      onNext={onNext}
    />
  );
}
