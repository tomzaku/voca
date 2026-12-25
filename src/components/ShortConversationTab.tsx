import { useCallback, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  speakingQuestions,
  speakingTopicGroups,
  type SpeakingDifficulty,
  type SpeakingQuestion,
  type SpeakingTopic,
} from '../data/englishSpeaking';
import { useSpeakingProgress, isPracticed, type QuestionProgress } from '../hooks/useSpeakingProgress';
import { useOpenScript } from '../hooks/useOpenScript';
import { ReadAloud } from './ReadAloud';
import { PracticeButton } from './PracticeButton';
import { IpaText, IpaToggle } from './IpaText';
import { PracticeList } from './PracticeList';
import { AnswerPanel, RecordButton, useAnswerRecorder } from './AnswerRecorder';
import { PracticeDock } from './scriptPractice';
import { SentenceScorePanel } from './pronunciation/SentenceScore';
import { speakText, stopSpeaking } from '../lib/tts';
import { finishPlanTask } from '../hooks/useCourse';

// "Short Conversation" — a big bank of everyday questions, laid out like IELTS
// Speaking: a plain list beside one open question, and everything you can do to
// it in the bar at its foot. Progress is device-local (`useSpeakingProgress`).

type Status = 'all' | 'todo' | 'practiced' | 'saved';

const STATUSES: { id: Status; labelId: string }[] = [
  { id: 'all', labelId: 'conversation.statusAll' },
  { id: 'todo', labelId: 'conversation.statusTodo' },
  { id: 'practiced', labelId: 'conversation.statusPracticed' },
  { id: 'saved', labelId: 'conversation.statusSaved' },
];

const DIFFICULTIES: SpeakingDifficulty[] = ['easy', 'medium', 'hard'];
const DIFFICULTY_LABEL: Record<SpeakingDifficulty, string> = {
  easy: 'conversation.levelEasy',
  medium: 'conversation.levelMedium',
  hard: 'conversation.levelHard',
};
// Spelled out in full — Tailwind only keeps classes it finds as whole strings.
const DIFFICULTY_CLASS: Record<SpeakingDifficulty, string> = {
  easy: 'text-accent-green bg-accent-green/10 border-accent-green/20',
  medium: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
  hard: 'text-accent-red bg-accent-red/10 border-accent-red/20',
};

const TOPIC_ICON: Record<SpeakingTopic, string> = {
  'Self Introduction': 'lucide:smile',
  'Childhood & Memories': 'lucide:baby',
  'Relationships & Family': 'lucide:heart',
  'Future Plans': 'lucide:telescope',
  'Daily Life': 'lucide:sun',
  'Home & Neighborhood': 'lucide:house',
  'Food & Culture': 'lucide:utensils',
  'Shopping & Fashion': 'lucide:shopping-bag',
  'Money & Finance': 'lucide:wallet',
  'Health & Wellness': 'lucide:heart-pulse',
  'Hobbies & Interests': 'lucide:palette',
  'Movies, Music & Books': 'lucide:clapperboard',
  'Sports & Games': 'lucide:trophy',
  'Animals & Pets': 'lucide:paw-print',
  'Celebrations & Holidays': 'lucide:party-popper',
  'Hometown & Travel': 'lucide:plane',
  'Environment & Nature': 'lucide:leaf',
  'Opinions & Ideas': 'lucide:message-circle',
  'Education & Learning': 'lucide:graduation-cap',
  'Problem Solving': 'lucide:puzzle',
  'What If': 'lucide:sparkles',
  'Feelings & Emotions': 'lucide:smile-plus',
  'Friends & Social Life': 'lucide:heart-handshake',
  'Manners & Etiquette': 'lucide:handshake',
  'Art & Creativity': 'lucide:brush',
  'Weather & Seasons': 'lucide:cloud-sun',
  'Getting Around': 'lucide:bus',
  'Society & Community': 'lucide:landmark',
  'Languages & Communication': 'lucide:languages',
};

function matchesStatus(status: Status, p: QuestionProgress | undefined): boolean {
  if (status === 'todo') return !isPracticed(p);
  if (status === 'practiced') return isPracticed(p);
  if (status === 'saved') return !!p?.saved;
  return true;
}

/* ─── The open question ──────────────────────────────────────── */
/** One step at a time, so the bar never offers two buttons that sound alike:
 *  answer out loud, compare with the sample, then the next question. Keyed by
 *  question, so leaving it drops the recording and stops the mic. */
function QuestionView({ q, isOpen, onOpen, onBack, onNext }: {
  q: SpeakingQuestion;
  /** It's the one in the address, not just what fills the pane beside the list. */
  isOpen: boolean;
  /** An answer is starting: give this question the address, so Back returns to the list. */
  onOpen: () => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions[q.id]);
  const { markPracticed, toggleSaved } = useSpeakingProgress();
  const done = isPracticed(progress);
  const [answerIdx, setAnswerIdx] = useState(0);
  const answer = q.sampleAnswers[Math.min(answerIdx, q.sampleAnswers.length - 1)];
  // The sample stays covered so you answer in your own words first; it uncovers
  // by itself once you've answered, ready to compare.
  const [showSample, setShowSample] = useState(false);
  const finish = () => { markPracticed(q.id); setShowSample(true); finishPlanTask('conversation'); };
  // The sample on screen is the script, should the learner read it aloud.
  const rec = useAnswerRecorder(finish, showSample ? answer.answer : undefined);

  // No microphone to use: saying it and ticking it off is all there is.
  const noMic = rec.phase === 'unsupported' || rec.phase === 'denied';
  const [saidIt, setSaidIt] = useState(false);
  const recording = rec.phase === 'recording' || rec.phase === 'thinking';
  const answered = noMic ? saidIt : !!rec.heard && !recording;

  return (
    // As tall as the window, so the bar is always at its foot and never moves as
    // the answer fills in. A desktop has room to make it one card, the question in
    // the middle of it; spread over separate boxes it left Record alone far below.
    <article className="flex flex-col min-h-[calc(100dvh-10rem)] lg:min-h-[calc(100dvh-11.5rem)] lg:rounded-2xl lg:border lg:border-border lg:bg-bg-card lg:p-5 lg:pb-3">
      {isOpen && (
        <button
          onClick={onBack}
          className="lg:hidden self-start flex items-center gap-1 mb-3 text-xs font-semibold text-text-muted hover:text-text-primary cursor-pointer"
        >
          <Icon icon="lucide:arrow-left" width={14} /> <FormattedMessage id="conversation.allQuestions" />
        </button>
      )}

      <header className="rounded-xl border border-border bg-bg-card p-4 sm:p-5 lg:contents">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${DIFFICULTY_CLASS[q.difficulty]}`}>
            <FormattedMessage id={DIFFICULTY_LABEL[q.difficulty]} />
          </span>
          <span className="flex items-center gap-1 font-semibold text-text-secondary">
            <Icon icon={TOPIC_ICON[q.topic as SpeakingTopic] ?? 'lucide:message-circle'} width={13} /> {q.topic}
          </span>
          {done && <span className="flex items-center gap-1 font-semibold text-accent-green"><Icon icon="lucide:check" width={12} /> <FormattedMessage id="conversation.statusPracticed" /></span>}
          <IpaToggle className="ml-auto -my-2" />
          <button
            onClick={() => toggleSaved(q.id)}
            aria-pressed={!!progress?.saved}
            aria-label={intl.formatMessage({ id: progress?.saved ? 'conversation.removeFromSaved' : 'conversation.saveForLater' })}
            title={intl.formatMessage({ id: progress?.saved ? 'conversation.removeFromSaved' : 'conversation.saveForLater' })}
            className={`-my-1.5 -mr-1.5 w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              progress?.saved ? 'text-accent-yellow' : 'text-text-muted hover:text-accent-yellow hover:bg-bg-hover/60'
            }`}
          >
            <Icon icon={progress?.saved ? 'solar:bookmark-bold' : 'lucide:bookmark'} width={18} />
          </button>
        </div>
        <div className="hidden lg:block flex-1" />
        <h2 className="mt-2 text-xl font-extrabold text-text-primary leading-snug lg:mt-6 lg:mx-auto lg:max-w-2xl lg:text-3xl lg:text-center lg:text-balance"><IpaText text={q.question} /></h2>
        {!!q.usefulPhrases?.length && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 lg:mt-5 lg:mx-auto lg:max-w-2xl lg:justify-center" role="group" aria-label={intl.formatMessage({ id: 'conversation.usefulPhrases' })}>
            <Icon icon="lucide:lightbulb" width={15} className="text-accent-yellow" />
            {q.usefulPhrases.map((phrase) => (
              <span key={phrase} className="text-xs px-2.5 py-1 rounded-full bg-accent-yellow/10 text-text-secondary border border-accent-yellow/15"><IpaText text={phrase} /></span>
            ))}
          </div>
        )}
      </header>

      {/* Theirs first, then the sample to hold it against. */}
      {(recording || rec.heard !== null || rec.phase === 'denied') && (
        <div className="mt-4 rounded-xl border border-border bg-bg-card overflow-hidden [&>:first-child]:border-t-0 lg:mt-8 lg:mx-auto lg:w-full lg:max-w-2xl">
          <AnswerPanel rec={rec} />
          {rec.phase === 'denied' && <div className="px-3 sm:px-4 pb-3"><RecordButton rec={rec} onStart={onOpen} /></div>}
          {rec.pronunciation.status !== 'off' && rec.pronunciation.status !== 'idle' && !recording && (
            <SentenceScorePanel
              state={rec.pronunciation}
              onHearWord={(w) => { stopSpeaking(); void speakText(w); }}
              className="px-3 sm:px-4 py-3 border-t border-border"
            />
          )}
        </div>
      )}

      {/* Always here, blurred until tapped — and blurred again by another tap. */}
      <div className={`mt-4 rounded-xl border border-border bg-bg-card p-4 lg:mx-auto lg:w-full lg:max-w-2xl ${rec.heard === null && !recording ? 'lg:mt-8' : ''}`}>
        <div className="flex items-center justify-between gap-2 mb-2 min-h-8">
          {q.sampleAnswers.length > 1 ? (
            <div className="flex flex-wrap gap-1 p-0.5 rounded-lg bg-bg-tertiary">
              {q.sampleAnswers.map((sa, i) => (
                <button
                  key={i}
                  onClick={() => setAnswerIdx(i)}
                  aria-pressed={i === answerIdx}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    i === answerIdx ? 'bg-bg-card text-accent-cyan shadow-sm' : 'text-text-muted hover:text-text-secondary'
                  }`}
                >
                  {sa.label}
                </button>
              ))}
            </div>
          ) : (
            <span className="text-xs font-semibold text-accent-cyan"><FormattedMessage id="conversation.sampleAnswer" /></span>
          )}
          {showSample && <ReadAloud text={answer.answer} />}
        </div>
        {/* A tap that ends a text selection is someone picking out a word, not hiding it. */}
        <p
          role="button"
          tabIndex={0}
          aria-pressed={showSample}
          aria-label={showSample ? undefined : intl.formatMessage({ id: 'conversation.showSample' })}
          title={intl.formatMessage({ id: showSample ? 'conversation.hideSample' : 'conversation.showSample' })}
          onClick={() => { if (!showSample || !window.getSelection()?.toString()) setShowSample((v) => !v); }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setShowSample((v) => !v); } }}
          className={`text-sm text-text-secondary leading-relaxed whitespace-pre-line cursor-pointer transition-[filter] duration-200 ${
            showSample ? '' : 'blur-[6px] select-none hover:blur-[5px]'
          }`}
        >
          <IpaText text={answer.answer} />
        </p>
      </div>

      <div className="flex-1" />
      <PracticeDock>
        {/* One width throughout, the main button filling whatever the others leave.
            On a desktop it's the foot of the card: as wide as it, and solid down to
            the window's edge, so a long answer scrolls away behind it. */}
        <div className="relative w-full sm:w-96 mx-auto p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex items-center gap-2 lg:w-full lg:px-[calc(50%-12rem)] lg:rounded-none lg:border-0 lg:bg-bg-card lg:shadow-none lg:after:absolute lg:after:inset-x-0 lg:after:top-full lg:after:h-3 lg:after:bg-bg-card">
          <PracticeButton topic={q.topic} focus={q.question} size="bar" label={intl.formatMessage({ id: 'conversation.aiChat' })} onStart={() => markPracticed(q.id)} />
          {answered && !noMic && <RecordButton rec={rec} onStart={onOpen} />}
          {answered ? (
            <button onClick={onNext} className={PRIMARY}>
              <FormattedMessage id="conversation.nextQuestion" /> <Icon icon="lucide:arrow-right" width={16} />
            </button>
          ) : noMic ? (
            <button onClick={() => { onOpen(); setSaidIt(true); finish(); }} className={PRIMARY}>
              <Icon icon="lucide:check" width={16} /> <FormattedMessage id="conversation.saidIt" />
            </button>
          ) : (
            <RecordButton rec={rec} big onStart={onOpen} />
          )}
        </div>
      </PracticeDock>
    </article>
  );
}

const PRIMARY = 'flex-1 flex items-center justify-center gap-2 h-10 px-5 rounded-full text-sm font-bold whitespace-nowrap bg-accent-cyan text-bg-primary hover:opacity-90 transition-opacity cursor-pointer';

/* ─── The tab ────────────────────────────────────────────────── */
export function ShortConversationTab() {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);
  const [status, setStatus] = useState<Status>('all');
  const [topic, setTopic] = useState<string>('all');
  const [level, setLevel] = useState<SpeakingDifficulty | 'all'>('all');
  const [query, setQuery] = useState('');
  // Mobile shows the list or the open question, not both; desktop shows both.
  const { activeId, isOpen, open, close } = useOpenScript('conversation', speakingQuestions);
  const active = speakingQuestions.find((q) => q.id === activeId) ?? speakingQuestions[0];

  const needle = query.trim().toLowerCase();
  const visible = useMemo(
    () => speakingQuestions.filter((q) =>
      (topic === 'all' || q.topic === topic)
      && (level === 'all' || q.difficulty === level)
      && (!needle || q.question.toLowerCase().includes(needle) || q.topic.toLowerCase().includes(needle))
      && matchesStatus(status, progress[q.id])),
    [topic, level, needle, status, progress],
  );
  const groups = useMemo(
    () => speakingTopicGroups.flatMap((g) => g.topics)
      .map((t) => ({
        key: t,
        heading: topic === 'all' && t,
        items: visible.filter((q) => q.topic === t).map((q) => ({ id: q.id, title: q.question })),
      }))
      .filter((g) => g.items.length > 0),
    [visible, topic],
  );
  const practiced = visible.filter((q) => isPracticed(progress[q.id])).length;

  const select = useCallback((id: string) => {
    open(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [open]);

  /** The next question down the list, preferring ones not yet practiced. By its
   *  place in the whole list: answering one can take it out of "To do". */
  const next = () => {
    const order = speakingTopicGroups.flatMap((g) => g.topics).flatMap((t) => speakingQuestions.filter((q) => q.topic === t));
    const at = order.findIndex((q) => q.id === activeId);
    const shown = new Set((visible.some((q) => q.id !== activeId) ? visible : speakingQuestions).map((q) => q.id));
    const pool = [...order.slice(at + 1), ...order.slice(0, at)].filter((q) => shown.has(q.id));
    const pick = pool.find((q) => !isPracticed(progress[q.id])) ?? pool[0];
    if (pick) select(pick.id);
  };

  /** Any question in the list but the open one — a new one while there are any. */
  const pickRandom = () => {
    const others = visible.filter((q) => q.id !== activeId);
    const fresh = others.filter((q) => !isPracticed(progress[q.id]));
    const from = fresh.length ? fresh : others;
    if (from.length) select(from[Math.floor(Math.random() * from.length)].id);
  };

  return (
    <div className="lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6">
      <aside className={`${isOpen ? 'hidden' : ''} lg:flex lg:flex-col lg:sticky lg:top-[calc(4.75rem+env(safe-area-inset-top))] lg:self-start lg:h-[calc(100dvh-11.5rem)]`}>
        <div className="space-y-2.5">
          <div className="flex gap-1 p-1 rounded-xl bg-bg-tertiary" role="group" aria-label={intl.formatMessage({ id: 'conversation.show' })}>
            {STATUSES.map((s) => (
              <button
                key={s.id}
                onClick={() => setStatus(s.id)}
                aria-pressed={status === s.id}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  status === s.id ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <FormattedMessage id={s.labelId} />
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 px-3 rounded-xl border border-border bg-bg-card focus-within:border-accent-cyan/50 transition-colors">
            <Icon icon="lucide:search" width={15} className="shrink-0 text-text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') setQuery(''); }}
              placeholder={intl.formatMessage({ id: 'conversation.searchQuestions' })}
              className="flex-1 min-w-0 py-2 bg-transparent text-[13px] text-text-primary placeholder:text-text-muted outline-none"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label={intl.formatMessage({ id: 'conversation.clearSearch' })} className="shrink-0 text-text-muted hover:text-text-primary cursor-pointer">
                <Icon icon="lucide:x" width={15} />
              </button>
            )}
          </label>
          <div className="flex gap-2">
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label={intl.formatMessage({ id: 'speaking.topic' })}
              className="select-field flex-1 min-w-0 pl-3 py-2 rounded-xl border border-border bg-bg-card text-[13px] text-text-primary outline-none focus:border-accent-cyan/50 cursor-pointer"
            >
              <option value="all">{intl.formatMessage({ id: 'conversation.allTopics' })}</option>
              {speakingTopicGroups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.topics.map((t) => <option key={t} value={t}>{t}</option>)}
                </optgroup>
              ))}
            </select>
            <button
              onClick={pickRandom}
              title={intl.formatMessage({ id: 'conversation.randomHint' })}
              className="flex items-center gap-1.5 px-3 rounded-xl border border-border bg-bg-card text-[13px] font-semibold text-text-secondary hover:text-accent-cyan hover:border-accent-cyan/50 transition-colors cursor-pointer"
            >
              <Icon icon="lucide:shuffle" width={14} /> <FormattedMessage id="conversation.random" />
            </button>
          </div>
          <div className="flex items-center gap-1 pl-1 pb-2 mb-2 border-b border-border text-xs text-text-muted">
            <span className="flex-1 tabular-nums"><FormattedMessage id="speaking.ieltsPracticedOf" values={{ done: practiced, total: visible.length }} /></span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as SpeakingDifficulty | 'all')}
              aria-label={intl.formatMessage({ id: 'conversation.level' })}
              className="select-field py-1.5 pl-2 rounded-lg bg-transparent font-semibold text-text-muted hover:text-text-primary outline-none cursor-pointer"
            >
              <option value="all">{intl.formatMessage({ id: 'conversation.allLevels' })}</option>
              {DIFFICULTIES.map((d) => <option key={d} value={d}>{intl.formatMessage({ id: DIFFICULTY_LABEL[d] })}</option>)}
            </select>
          </div>
        </div>

        <PracticeList groups={groups} activeId={activeId} onSelect={select} unfolded={!!needle || status === 'practiced' || status === 'saved'} />
      </aside>

      <section className={`${isOpen ? '' : 'hidden lg:block'} min-w-0`}>
        <QuestionView key={active.id} q={active} isOpen={isOpen} onOpen={() => open(active.id)} onBack={close} onNext={next} />
      </section>
    </div>
  );
}
