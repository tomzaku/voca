import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { speakingQuestions, type SpeakingQuestion } from '../../data/englishSpeaking';
import { isPracticed, useSpeakingProgress, type QuestionProgress } from '../../hooks/useSpeakingProgress';
import { speakText, stopSpeaking } from '../../lib/tts';
import { useAnswerRecorder } from '../AnswerRecorder';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

/** A question not practised yet, at random — any question once they all are. */
function pick(practiced: Record<string, QuestionProgress>, not?: string): SpeakingQuestion {
  const todo = speakingQuestions.filter((q) => !isPracticed(practiced[q.id]) && q.id !== not);
  const pool = todo.length ? todo : speakingQuestions.filter((q) => q.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Short Conversation in the card: one everyday question, answered out loud.
 * Recording an answer (or saying you did) is the session — the same tick the
 * full page gives, so it counts on today's plan as well.
 */
export function WidgetConversation() {
  const onDone = usePlanTick('conversation');
  const progress = useSpeakingProgress((s) => s.questions);
  const [q, setQ] = useState(() => pick(progress));
  // Keyed by question: a new one drops the recording and stops the mic.
  return <Question key={q.id} q={q} done={isPracticed(progress[q.id])} onDone={onDone} onNext={() => setQ(pick(progress, q.id))} />;
}

function Question({ q, done, onDone, onNext }: { q: SpeakingQuestion; done: boolean; onDone: () => void; onNext: () => void }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const markPracticed = useSpeakingProgress((s) => s.markPracticed);
  const [showSample, setShowSample] = useState(false);
  const sample = q.sampleAnswers[0]?.answer ?? '';
  const answered = () => { markPracticed(q.id); onDone(); };
  const rec = useAnswerRecorder(() => { answered(); setShowSample(true); }, showSample ? sample : undefined);
  const recording = rec.phase === 'recording';
  const busy = rec.phase === 'requesting' || rec.phase === 'thinking';
  const said = recording ? rec.live : rec.heard;
  const phrases = useMemo(() => q.usefulPhrases?.slice(0, 4) ?? [], [q]);

  const hear = (text: string) => { stopSpeaking(); void speakText(text); };

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-start gap-1.5">
        <p className="flex-1 text-sm font-semibold leading-snug">{q.question}</p>
        <button type="button" onClick={() => hear(q.question)} className={`shrink-0 ${glass.tool}`} aria-label={t('word.readAloud')} title={t('word.readAloud')}>
          <Icon icon="lucide:volume-2" width={15} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        {phrases.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {phrases.map((p) => <span key={p} className={glass.chip}>{p}</span>)}
          </div>
        )}

        {(said !== null || rec.phase === 'thinking') && (
          <div className={`px-2.5 py-1.5 ${glass.field}`}>
            <p className="flex items-center gap-1.5 text-[11px] text-white/65">
              {recording && <span className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />}
              {t(rec.phase === 'thinking' ? 'conversation.recordTranscribing' : 'conversation.recordYouSaid')}
            </p>
            <p className="text-[13px] leading-relaxed">
              {said || (said === '' && !recording ? t('conversation.recordNothingHeard') : '…')}
            </p>
          </div>
        )}
        {rec.phase === 'denied' && <p className={glass.muted}>{t('widget.task.micDenied')}</p>}

        {showSample ? (
          <div className={`px-2.5 py-1.5 ${glass.field}`}>
            <p className="flex items-center gap-1 text-[11px] text-white/65">
              {t('conversation.sampleAnswer')}
              <span className="flex-1" />
              <button type="button" onClick={() => hear(sample)} className={glass.tool} aria-label={t('word.readAloud')}>
                <Icon icon="lucide:volume-2" width={13} />
              </button>
            </p>
            <p className="text-[13px] leading-relaxed whitespace-pre-line">{sample}</p>
          </div>
        ) : (
          <button type="button" onClick={() => setShowSample(true)} className={`self-start ${glass.link}`}>
            {t('conversation.showSample')}
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {rec.phase !== 'unsupported' && (
          <button
            type="button"
            onClick={recording ? rec.stop : rec.start}
            disabled={busy}
            className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-60 ${glass.pill} ${recording ? '!bg-accent-red/60 animate-pulse' : ''}`}
          >
            <Icon icon={busy ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} width={14} className={busy ? 'animate-spin' : ''} />
            {t(recording ? 'conversation.recordStop' : rec.heard !== null ? 'conversation.recordAgain' : 'conversation.recordStart')}
          </button>
        )}
        {done ? (
          <span className="flex items-center gap-1 text-[12px] text-accent-green">
            <Icon icon="lucide:circle-check" width={14} /> {t('conversation.statusPracticed')}
          </span>
        ) : (
          <button type="button" onClick={answered} className={`px-3 py-1.5 ${glass.pill}`}>
            {t('conversation.iAnsweredIt')}
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={onNext} className={glass.tool} aria-label={t('conversation.random')} title={t('conversation.random')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>
    </div>
  );
}
