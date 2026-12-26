import { useState } from 'react';
import { Icon } from '@iconify/react';
import TextareaAutosize from 'react-textarea-autosize';
import { FormattedMessage, useIntl } from 'react-intl';
import { questionOf, useExamClock, useIeltsHistory, useIeltsQuestion } from '../hooks/useIeltsWriting';
import { useIeltsWritingScore, wordCount as countWords, IELTS_MIN_TO_SCORE } from '../hooks/useIeltsWritingScore';
import { ieltsCategories, type IeltsWritingQuestion } from '../data/ieltsWriting';
import { IELTS_CATEGORY_TIPS, taskTips } from '../data/ieltsWritingTips';
import { IELTS_PAPERS } from '../lib/course';
import type { IeltsScoreResult } from '../lib/ieltsScoreResult';
import type { IeltsSubmission } from '../lib/ieltsSubmissionsApi';
import { categoryName, showsDescription, taskLabelId } from '../lib/ieltsWritingTask';
import { FixList } from './FixList';
import { IeltsChart } from './IeltsChart';

const MAX_ESSAY = 8000;

/** Band-score colour, banded to match how examiners talk about scores. */
function bandColorClass(band: number): string {
  if (band >= 7) return 'text-accent-green';
  if (band >= 5.5) return 'text-accent-yellow';
  return 'text-accent-red';
}

function BandChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border bg-bg-tertiary/50 p-2.5 text-center">
      <div className={`text-xl font-display font-bold tabular-nums ${bandColorClass(value)}`}>{value.toFixed(1)}</div>
      <div className="text-[10px] font-bold text-text-muted uppercase tracking-wide mt-0.5">{label}</div>
    </div>
  );
}

/** The bands and what's behind them — for a fresh score and an old one alike. */
export function ScoreCard({ result, task, old }: { result: IeltsScoreResult; task?: number; old?: boolean }) {
  const intl = useIntl();
  return (
    <div className="card-game border-accent-green p-4 sm:p-5">
      <div className="flex items-center gap-4 mb-4">
        <div className="text-center shrink-0">
          <div className={`text-4xl font-display font-bold tabular-nums ${bandColorClass(result.bandOverall)}`}>
            {result.bandOverall.toFixed(1)}
          </div>
          <div className="text-[10px] font-bold text-text-muted uppercase tracking-wide"><FormattedMessage id="writing.ieltsOverallBand" /></div>
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{result.summary}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
        <BandChip
          label={intl.formatMessage({ id: task === 1 ? 'writing.ieltsTaskAchievement' : 'writing.ieltsTaskResponse' })}
          value={result.bandTask}
        />
        <BandChip label={intl.formatMessage({ id: 'writing.ieltsCoherence' })} value={result.bandCoherence} />
        <BandChip label={intl.formatMessage({ id: 'writing.ieltsLexical' })} value={result.bandLexical} />
        <BandChip label={intl.formatMessage({ id: 'writing.ieltsGrammar' })} value={result.bandGrammar} />
      </div>

      {result.strengths.length > 0 && (
        <div className="mb-3">
          <p className="text-xs font-bold text-accent-green uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Icon icon="lucide:thumbs-up" /> <FormattedMessage id="writing.ieltsStrengths" />
          </p>
          <ul className="space-y-1">
            {result.strengths.map((s, i) => (
              <li key={i} className="text-sm text-text-secondary flex items-start gap-1.5">
                <span className="text-accent-green mt-0.5">•</span> {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.improvements.length > 0 && (
        <div>
          <p className="text-xs font-bold text-accent-orange uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Icon icon="lucide:target" /> <FormattedMessage id="writing.ieltsToImprove" />
          </p>
          <ul className="space-y-1">
            {result.improvements.map((s, i) => (
              <li key={i} className="text-sm text-text-secondary flex items-start gap-1.5">
                <span className="text-accent-orange mt-0.5">•</span> {s}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!!result.fixes?.length && <div className="mt-4 pt-4 border-t border-border"><FixList fixes={result.fixes} titleId="writing.ieltsFixes" old={old} /></div>}
    </div>
  );
}

const pill = (on: boolean) =>
  `px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
    on ? 'border-accent-cyan bg-accent-cyan/15 text-accent-cyan' : 'border-border bg-bg-card text-text-secondary hover:border-border-light'
  }`;

/**
 * IELTS Writing practice (band scoring is Pro): pick the paper, task and kind
 * of question, get a prompt from the static bank (src/data/ieltsWriting.ts —
 * same posture as IELTS Speaking/Dialogue/Podcast: hand-written content, not a
 * table, not user-created), write against the exam clock, and get it scored
 * like an examiner would — one band per criterion, plus overall. Every essay
 * marked can be opened again below, and its question written afresh.
 */
export function IeltsWritingPage() {
  const intl = useIntl();
  const { question, round, paper, setPaper, task, category, pick, next, again } = useIeltsQuestion();
  const history = useIeltsHistory();
  const types = task ? ieltsCategories(paper, task) : [];

  return (
    <div>
      <p className="text-sm text-text-muted mb-5">
        <FormattedMessage
          id="writing.ieltsIntro"
          values={{ b: (c) => <span className="font-bold text-text-secondary">{c}</span> }}
        />
      </p>

      {/* ── Which paper, task and kind of question ── */}
      <div className="flex flex-wrap items-center gap-1.5 mb-2">
        <div role="group" aria-label={intl.formatMessage({ id: 'course.paper.title' })} title={intl.formatMessage({ id: 'course.paper.hint' })} className="flex gap-1.5">
          {IELTS_PAPERS.map((p) => (
            <button key={p} aria-pressed={paper === p} onClick={() => setPaper(p)} className={pill(paper === p)}>
              <FormattedMessage id={`course.paper.${p}`} />
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        {([undefined, 1, 2] as const).map((t) => (
          <button key={t ?? 'any'} aria-pressed={task === t} onClick={() => pick(t)} className={pill(task === t)}>
            <FormattedMessage id={t === undefined ? 'writing.ieltsEitherTask' : t === 1 ? 'writing.ieltsTask1Short' : 'writing.ieltsTask2Short'} />
          </button>
        ))}
        <button onClick={next} className={`ml-auto flex items-center gap-1.5 ${pill(false)}`}>
          <Icon icon="lucide:shuffle" /> <FormattedMessage id="writing.ieltsNewQuestion" />
        </button>
        {types.length > 1 && (
          <div className="basis-full flex flex-wrap gap-1.5">
            {[undefined, ...types].map((c) => (
              <button key={c ?? 'any'} aria-pressed={category === c} onClick={() => pick(task, c)} className={pill(category === c)}>
                {c ? <span className="inline-block first-letter:uppercase">{categoryName(c)}</span> : <FormattedMessage id="writing.ieltsAnyType" />}
              </button>
            ))}
          </div>
        )}
      </div>

      <Sheet key={round} question={question} onSaved={history.add} />
      <History history={history} onAgain={(q) => { again(q); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
    </div>
  );
}

/** The task as the exam paper gives it. `scored`: the overview beside a chart can show now. */
export function IeltsPrompt({ question, scored }: { question: IeltsWritingQuestion; scored: boolean }) {
  return (
    <div className="card-game border-accent-cyan p-4 sm:p-5 mb-4 space-y-2.5">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-cyan/15 text-accent-cyan uppercase tracking-wider">
          <FormattedMessage id={taskLabelId(question)} />
        </span>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-bg-tertiary text-text-muted uppercase tracking-wider">
          {categoryName(question.category)}
        </span>
        <span className="text-[11px] text-text-muted ml-auto">
          <FormattedMessage
            id="writing.ieltsPromptLimits"
            values={{ minWords: question.minWords, minutes: question.timeMinutes }}
          />
        </span>
      </div>
      <p className="text-base text-text-primary leading-relaxed">{question.prompt}</p>
      {question.chartData && (
        <div className="mt-1 p-3 rounded-lg bg-bg-tertiary/60 border border-border">
          <IeltsChart data={question.chartData} />
        </div>
      )}
      {/* Beside a chart this is the overview they're here to write, so it waits for the score. */}
      {showsDescription(question, scored) && (
        <div className={question.chartData ? '' : 'mt-1 p-3 rounded-lg bg-bg-tertiary/60 border border-border'}>
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">
            <FormattedMessage id={question.chartData ? 'writing.ieltsWhatItShows' : 'writing.ieltsDataDescribed'} />
          </p>
          <p className="text-sm text-text-secondary leading-relaxed">{question.dataDescription}</p>
        </div>
      )}
    </div>
  );
}

/** One question and the essay on it — keyed by the pick, so each starts blank. */
function Sheet({ question, onSaved }: { question: IeltsWritingQuestion; onSaved: (s: IeltsSubmission) => void }) {
  const intl = useIntl();
  const { score, scoring, result, locked } = useIeltsWritingScore(onSaved);
  const [essay, setEssay] = useState('');
  const [showTips, setShowTips] = useState(false);
  const [showSample, setShowSample] = useState(false);
  // Index into question.sampleAnswers — default to the middle (mid-band) tier,
  // since that's the most useful reference point for most learners.
  const [sampleIndex, setSampleIndex] = useState(1);
  const clock = useExamClock(question.timeMinutes, !!result);
  const wordCount = countWords(essay);
  const general = taskTips(question);

  const write = (v: string) => {
    if (v.trim()) clock.begin();
    setEssay(v.slice(0, MAX_ESSAY));
  };

  return (
    <>
      <IeltsPrompt question={question} scored={!!result} />

      {/* ── Tips / model answer toggles ── */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setShowTips((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
            showTips
              ? 'border-accent-purple bg-accent-purple/15 text-accent-purple'
              : 'border-border bg-bg-card text-text-secondary hover:border-border-light'
          }`}
        >
          <Icon icon="lucide:lightbulb" /> <FormattedMessage id="writing.ieltsTips" />
        </button>
        <button
          onClick={() => setShowSample((v) => !v)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
            showSample
              ? 'border-accent-purple bg-accent-purple/15 text-accent-purple'
              : 'border-border bg-bg-card text-text-secondary hover:border-border-light'
          }`}
        >
          <Icon icon="lucide:file-text" /> <FormattedMessage id="writing.ieltsModelAnswer" />
        </button>
      </div>

      {showTips && (
        <div className="card-game border-accent-purple p-4 mb-4 space-y-3 animate-fade-in">
          {general.length > 0 && (
            <div>
              <p className="text-xs font-bold text-accent-purple uppercase tracking-wider mb-1.5">
                <FormattedMessage id={taskLabelId(question)} />
              </p>
              <ul className="space-y-1">
                {general.map((tip, i) => (
                  <li key={i} className="text-sm text-text-secondary flex items-start gap-1.5">
                    <span className="text-accent-purple mt-0.5">•</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {IELTS_CATEGORY_TIPS[question.category] && (
            <div>
              <p className="text-xs font-bold text-accent-purple uppercase tracking-wider mb-1.5 capitalize">
                <FormattedMessage
                  id="writing.ieltsCategoryStructure"
                  values={{ category: categoryName(question.category) }}
                />
              </p>
              <ul className="space-y-1">
                {IELTS_CATEGORY_TIPS[question.category].structure.map((tip, i) => (
                  <li key={i} className="text-sm text-text-secondary flex items-start gap-1.5">
                    <span className="text-accent-purple mt-0.5">•</span> {tip}
                  </li>
                ))}
              </ul>
              <p className="text-xs font-bold text-accent-purple uppercase tracking-wider mb-1.5 mt-3"><FormattedMessage id="writing.ieltsUsefulPhrases" /></p>
              <div className="flex flex-wrap gap-1.5">
                {IELTS_CATEGORY_TIPS[question.category].phrases.map((phrase, i) => (
                  <span key={i} className="px-2 py-1 rounded-lg bg-bg-tertiary/60 border border-border text-xs text-text-secondary italic">
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showSample && (
        <div className="card-game border-accent-purple p-4 mb-4 animate-fade-in">
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-xs font-bold text-accent-purple uppercase tracking-wider"><FormattedMessage id="writing.ieltsSamplesByBand" /></p>
            <div className="flex items-center gap-1">
              {question.sampleAnswers.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setSampleIndex(i)}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-all ${
                    sampleIndex === i
                      ? 'border-accent-purple bg-accent-purple/15 text-accent-purple'
                      : 'border-border bg-bg-tertiary text-text-muted hover:text-text-secondary'
                  }`}
                >
                  <FormattedMessage id="writing.ieltsBand" values={{ band: s.band }} />
                </button>
              ))}
            </div>
          </div>
          <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap mb-3">
            {question.sampleAnswers[sampleIndex]?.text}
          </p>
          <div className="p-3 rounded-lg bg-bg-tertiary/60 border border-border">
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">
              <FormattedMessage id="writing.ieltsWhyBand" values={{ band: question.sampleAnswers[sampleIndex]?.band }} />
            </p>
            <p className="text-xs text-text-secondary leading-relaxed">{question.sampleAnswers[sampleIndex]?.explanation}</p>
          </div>
        </div>
      )}

      {/* ── Essay ── */}
      <div className="card-game border-accent-cyan p-3 sm:p-4 mb-4">
        <TextareaAutosize
          value={essay}
          onChange={(e) => write(e.target.value)}
          placeholder={intl.formatMessage({ id: 'writing.ieltsEssayPlaceholder' })}
          minRows={6}
          maxRows={30}
          className="w-full bg-transparent border-2 border-border rounded-xl px-4 py-3.5 text-base text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-cyan/60 resize-none leading-relaxed"
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2.5">
          <span className={`text-xs font-bold ${wordCount < question.minWords ? 'text-accent-orange' : 'text-text-muted'}`}>
            {intl.formatMessage({ id: 'writing.ieltsWordCountAim' }, { count: wordCount, minWords: question.minWords })}
          </span>
          <span
            role="timer"
            aria-label={`${intl.formatMessage({ id: 'writing.ieltsTimeLeft' })} ${clock.label}`}
            title={intl.formatMessage({ id: 'writing.ieltsTimeLeft' })}
            className={`flex items-center gap-1.5 text-xs font-bold tabular-nums ${clock.left < 300 ? 'text-accent-red' : 'text-text-muted'}`}
          >
            <Icon icon="lucide:timer" /> {clock.label}
          </span>
          <button
            onClick={() => void score(question, essay)}
            disabled={scoring || wordCount < IELTS_MIN_TO_SCORE}
            className="ml-auto btn-3d px-5 py-2.5 text-base bg-accent-cyan text-bg-primary font-bold disabled:opacity-60 flex items-center gap-2"
          >
            {scoring ? (
              <>
                <Icon icon="lucide:loader-2" className="animate-spin" /> <FormattedMessage id="writing.ieltsScoring" />
              </>
            ) : (
              <>
                <Icon icon="lucide:award" /> <FormattedMessage id="writing.ieltsGetScore" />
                {locked && (
                  <span className="text-[9px] px-1 py-px rounded bg-bg-primary/20 font-extrabold uppercase tracking-wider">
                    Pro
                  </span>
                )}
              </>
            )}
          </button>
        </div>
      </div>

      {result && (
        <section className="mb-6 animate-fade-in"><ScoreCard result={result} task={question.task} /></section>
      )}
    </>
  );
}

/** Essays already marked: tap one to read it again with its feedback, or write that question afresh. */
function History({ history, onAgain }: { history: ReturnType<typeof useIeltsHistory>; onAgain: (q: IeltsWritingQuestion) => void }) {
  const intl = useIntl();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = history.items.find((s) => s.id === openId);
  const question = open && questionOf(open);
  if (!history.items.length) return null;

  return (
    <section>
      <h2 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-2"><FormattedMessage id="writing.ieltsRecentScores" /></h2>
      <div className="flex flex-wrap gap-2">
        {history.items.map((s) => {
          const date = intl.formatDate(s.createdAt, { day: 'numeric', month: 'short' });
          return (
            <button
              key={s.id}
              aria-expanded={openId === s.id}
              aria-label={intl.formatMessage({ id: 'writing.ieltsOpenEssay' }, { date, band: s.bandOverall.toFixed(1) })}
              onClick={() => setOpenId(openId === s.id ? null : s.id)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${
                openId === s.id ? 'border-accent-cyan bg-accent-cyan/15' : 'border-border bg-bg-card hover:border-border-light'
              }`}
            >
              <span className={`text-sm font-display font-bold tabular-nums ${bandColorClass(s.bandOverall)}`}>{s.bandOverall.toFixed(1)}</span>
              <span className="text-[11px] text-text-muted">
                {date} · <FormattedMessage id="writing.ieltsWordsShort" values={{ count: s.wordCount }} />
              </span>
            </button>
          );
        })}
        {history.hasMore && (
          <button onClick={() => void history.more()} disabled={history.loading} className={`${pill(false)} disabled:opacity-60`}>
            <FormattedMessage id="writing.ieltsMoreScores" />
          </button>
        )}
      </div>

      {open && (
        <div className="mt-4 space-y-4 animate-fade-in">
          <div className="card-game border-accent-cyan p-4 sm:p-5">
            {question && (
              <>
                <p className="text-[10px] font-bold text-accent-cyan uppercase tracking-wider mb-1.5">
                  <FormattedMessage id={taskLabelId(question)} /> · {categoryName(question.category)}
                </p>
                <p className="text-sm text-text-primary leading-relaxed mb-4">{question.prompt}</p>
              </>
            )}
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1.5"><FormattedMessage id="writing.ieltsYourEssay" /></p>
            <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">{open.essay}</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {question && (
                <button onClick={() => { setOpenId(null); onAgain(question); }} className={`flex items-center gap-1.5 ${pill(true)}`}>
                  <Icon icon="lucide:rotate-ccw" /> <FormattedMessage id="writing.ieltsWriteAgain" />
                </button>
              )}
              <button onClick={() => setOpenId(null)} className={pill(false)}><FormattedMessage id="writing.ieltsCloseEssay" /></button>
            </div>
          </div>
          <ScoreCard result={open} task={question?.task} old />
        </div>
      )}
    </section>
  );
}
