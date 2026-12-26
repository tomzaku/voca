import { useEffect, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { useNavigate } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { questionOf, useExamClock, useIeltsHistory, useIeltsQuestion } from '../../hooks/useIeltsWriting';
import { useIeltsWritingScore, wordCount, IELTS_MIN_TO_SCORE } from '../../hooks/useIeltsWritingScore';
import { ieltsCategories } from '../../data/ieltsWriting';
import { IELTS_CATEGORY_TIPS, taskTips } from '../../data/ieltsWritingTips';
import { chartTables } from '../../lib/ieltsChartTable';
import { IELTS_PAPERS } from '../../lib/course';
import type { IeltsScoreResult } from '../../lib/ieltsScoreResult';
import { categoryName, showsDescription, taskLabelId } from '../../lib/ieltsWritingTask';
import { playCorrect, playSelect } from '../../lib/sfx';
import { PixelBar, PixelButton, PixelChip, PixelIcon, PixelLoader } from './pixel';
import { ChatCaption, ChatReply, KeeperChat } from './KeeperChat';

// IELTS Writing in the Quốc Học exam hall — the Writing page's question bank,
// tips and model answers, with the exam clock running once you start. Marked
// by the same examiner call (useIeltsWritingScore: Pro, saved to your
// history), one band per criterion. Task 1 data is shown as a table — the
// numbers behind the app's chart (lib/ieltsChartTable).
//
// A chat with Thầy Đồ like the stele: the task, its data, the tips and model
// answers are what he hands you (scrolling inside his box, so a long chart
// doesn't push your essay off the screen); your essay, the clock, the score
// button and the examiner's bands are your side. You leave by his close button.

type Extra = null | 'tips' | 'model';

/** Band colours, banded the way examiners talk about scores. */
const bandColor = (b: number) => (b >= 7 ? 'var(--px-good)' : b >= 5.5 ? 'var(--px-gold)' : 'var(--px-bad)');

export function IeltsWriting() {
  const desk = useIeltsQuestion();
  const history = useIeltsHistory();
  return <Paper key={desk.round} desk={desk} history={history} />;
}

/** The bands and what's behind them — for a fresh score and an old one alike. */
function Bands({ result, task }: { result: IeltsScoreResult; task?: number }) {
  const intl = useIntl();
  return (
    <div className="px-inset px-notch p-3">
      <div className="flex items-center gap-4">
        <div className="text-center shrink-0">
          <div className="px-num text-[40px] leading-none" style={{ color: bandColor(result.bandOverall) }}>{result.bandOverall.toFixed(1)}</div>
          <div className="px-title !text-[10px] text-[var(--px-muted)] mt-1"><FormattedMessage id="writing.ieltsOverallBand" /></div>
        </div>
        <p className="text-[14px] leading-snug">{result.summary}</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-3">
        {([
          [task === 1 ? 'writing.ieltsTaskAchievement' : 'writing.ieltsTaskResponse', result.bandTask],
          ['writing.ieltsCoherence', result.bandCoherence],
          ['writing.ieltsLexical', result.bandLexical],
          ['writing.ieltsGrammar', result.bandGrammar],
        ] as const).map(([id, band]) => (
          <div key={id} className="px-notch bg-[var(--px-paper-2)] p-2 text-center">
            <div className="px-num text-[22px] leading-none" style={{ color: bandColor(band) }}>{band.toFixed(1)}</div>
            <div className="px-title !text-[10px] text-[var(--px-muted)] mt-1 leading-tight">{intl.formatMessage({ id })}</div>
          </div>
        ))}
      </div>
      {result.strengths.length > 0 && (
        <>
          <p className="px-title !text-[11px] text-[var(--px-good)] mt-3"><FormattedMessage id="writing.ieltsStrengths" /></p>
          <ul className="list-disc pl-5 text-[14px] leading-snug space-y-0.5">{result.strengths.map((s) => <li key={s}>{s}</li>)}</ul>
        </>
      )}
      {result.improvements.length > 0 && (
        <>
          <p className="px-title !text-[11px] text-[var(--px-gold)] mt-3"><FormattedMessage id="writing.ieltsToImprove" /></p>
          <ul className="list-disc pl-5 text-[14px] leading-snug space-y-0.5">{result.improvements.map((s) => <li key={s}>{s}</li>)}</ul>
        </>
      )}
      {!!result.fixes?.length && (
        <>
          <p className="px-title !text-[11px] text-[var(--px-gold)] mt-3"><FormattedMessage id="writing.ieltsFixes" /></p>
          <ul className="text-[14px] leading-snug space-y-1">
            {result.fixes.map((f) => <li key={`${f.said}>${f.better}`}><del className="text-[var(--px-muted)]">{f.said}</del> → <b>{f.better}</b></li>)}
          </ul>
        </>
      )}
    </div>
  );
}

function Paper({ desk, history }: { desk: ReturnType<typeof useIeltsQuestion>; history: ReturnType<typeof useIeltsHistory> }) {
  const { question, paper, task, category: type } = desk;
  const intl = useIntl();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { score, scoring, result, locked } = useIeltsWritingScore(history.add);
  const [essay, setEssay] = useState('');
  const [extra, setExtra] = useState<Extra>(null);
  const [sample, setSample] = useState(1);
  const words = wordCount(essay);
  const types = task ? ieltsCategories(paper, task) : [];
  const general = taskTips(question);
  // An essay marked before, opened from the scores at the foot of your side.
  const [openId, setOpenId] = useState<string | null>(null);
  const old = history.items.find((h) => h.id === openId);
  const oldQuestion = old && questionOf(old);

  const clock = useExamClock(question.timeMinutes, !!result);

  useEffect(() => { if (result && !scoring && result.bandOverall >= 7) playCorrect(); }, [result, scoring]);

  const write = (v: string) => {
    if (v.trim()) clock.begin();
    setEssay(v.slice(0, 8000));
  };

  const tips = IELTS_CATEGORY_TIPS[question.category];
  const category = categoryName(question.category);

  return (
    <KeeperChat
      skill="writing"
      caption={(
        <ChatCaption
          label={<><FormattedMessage id={taskLabelId(question)} /> · {category}</>}
          aside={<FormattedMessage id="writing.ieltsPromptLimits" values={{ minWords: question.minWords, minutes: question.timeMinutes }} />}
        />
      )}
      line={intl.formatMessage({ id: 'world.ieltsLine' })}
      // The task, its data and his notes on it, scrolling inside his box.
      shows={(
        <div className="max-h-[38vh] overflow-y-auto pr-1 -mr-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5" role="group" aria-label={intl.formatMessage({ id: 'course.paper.title' })}>
            {IELTS_PAPERS.map((p) => (
              <PixelChip key={p} on={paper === p} onClick={() => { playSelect(); desk.setPaper(p); }}><FormattedMessage id={`course.paper.${p}`} /></PixelChip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {([undefined, 1, 2] as const).map((t) => (
              <PixelChip key={t ?? 'any'} on={task === t} onClick={() => { playSelect(); desk.pick(t); }}>
                <FormattedMessage id={t === undefined ? 'writing.ieltsEitherTask' : t === 1 ? 'writing.ieltsTask1Short' : 'writing.ieltsTask2Short'} />
              </PixelChip>
            ))}
            <span className="flex-1" />
            <PixelButton tone="paper" className="!py-1.5 !px-3" onClick={() => { playSelect(); desk.next(); }}>
              <PixelIcon name="retry" size={2} /> <FormattedMessage id="writing.ieltsNewQuestion" />
            </PixelButton>
            {types.length > 1 && (
              <div className="basis-full flex flex-wrap gap-1.5">
                {[undefined, ...types].map((c) => (
                  <PixelChip key={c ?? 'any'} on={type === c} onClick={() => { playSelect(); desk.pick(task, c); }}>
                    {c ? <span className="inline-block first-letter:uppercase">{categoryName(c)}</span> : <FormattedMessage id="writing.ieltsAnyType" />}
                  </PixelChip>
                ))}
              </div>
            )}
          </div>

          <p className="text-[17px] leading-snug">{question.prompt}</p>

          {question.chartData && chartTables(question.chartData).map((t, ti) => (
            <div key={ti} className="mt-3 overflow-x-auto">
              {(t.title || t.unit) && (
                <p className="px-title !text-[12px] text-[var(--px-accent)] mb-1">
                  {[t.title, t.unit && `(${t.unit})`].filter(Boolean).join(' ')}
                </p>
              )}
              <table className="px-inset px-notch w-full text-[13px] tabular-nums">
                <thead>
                  <tr>{t.columns.map((c, i) => <th key={i} className="px-2 py-1 text-left px-title !text-[11px] text-[var(--px-gold)]">{c}</th>)}</tr>
                </thead>
                <tbody>
                  {t.rows.map((r, ri) => (
                    <tr key={ri} className="border-t border-[#3a2e24]">
                      {r.map((v, i) => <td key={i} className={`px-2 py-1 ${i === 0 ? 'font-bold' : ''}`}>{v}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          {/* Beside a chart this is the overview they're here to write, so it waits for the score. */}
          {showsDescription(question, !!result) && (
            <p className="mt-3 text-[14px] text-[var(--px-muted)] leading-snug">{question.dataDescription}</p>
          )}

          <div className="flex flex-wrap gap-1.5 mt-3">
            <PixelChip on={extra === 'tips'} onClick={() => setExtra(extra === 'tips' ? null : 'tips')}><FormattedMessage id="writing.ieltsTips" /></PixelChip>
            <PixelChip on={extra === 'model'} onClick={() => setExtra(extra === 'model' ? null : 'model')}><FormattedMessage id="writing.ieltsModelAnswer" /></PixelChip>
          </div>
          {extra === 'tips' && (
            <div className="px-inset px-notch p-3 mt-2 text-[14px] leading-snug space-y-2">
              {general.length > 0 && <ul className="list-disc pl-5 space-y-1">{general.map((t) => <li key={t}>{t}</li>)}</ul>}
              {tips && (
                <>
                  <p className="px-title !text-[11px] text-[var(--px-accent)]">
                    <FormattedMessage id="writing.ieltsCategoryStructure" values={{ category }} />
                  </p>
                  <ul className="list-disc pl-5 space-y-1">{tips.structure.map((t) => <li key={t}>{t}</li>)}</ul>
                  <p className="px-title !text-[11px] text-[var(--px-accent)]"><FormattedMessage id="writing.ieltsUsefulPhrases" /></p>
                  <div className="flex flex-wrap gap-1.5">
                    {tips.phrases.map((p) => <span key={p} className="px-notch bg-[var(--px-paper-2)] px-2 py-0.5 italic">{p}</span>)}
                  </div>
                </>
              )}
            </div>
          )}
          {extra === 'model' && (
            <div className="px-inset px-notch p-3 mt-2">
              <div className="flex flex-wrap gap-1.5 mb-2">
                {question.sampleAnswers.map((s, i) => (
                  <PixelChip key={i} on={sample === i} onClick={() => setSample(i)}>
                    <FormattedMessage id="writing.ieltsBand" values={{ band: s.band }} />
                  </PixelChip>
                ))}
              </div>
              <p className="text-[14px] leading-relaxed whitespace-pre-wrap">{question.sampleAnswers[sample]?.text}</p>
              <p className="px-title !text-[11px] text-[var(--px-accent)] mt-3">
                <FormattedMessage id="writing.ieltsWhyBand" values={{ band: question.sampleAnswers[sample]?.band }} />
              </p>
              <p className="text-[13px] text-[var(--px-muted)] leading-snug">{question.sampleAnswers[sample]?.explanation}</p>
            </div>
          )}
        </div>
      )}
      reply={(
        <ChatReply>
          {scoring && !result && <PixelLoader label={<FormattedMessage id="writing.ieltsScoring" />} />}
          {result && (
            <Bands result={result} task={question.task} />
          )}

          {/* Grows with the essay, then scrolls; Enter is a new paragraph, not a submit. */}
          <TextareaAutosize
            value={essay}
            onChange={(e) => write(e.target.value)}
            minRows={5}
            maxRows={14}
            placeholder={intl.formatMessage({ id: 'writing.ieltsEssayPlaceholder' })}
            className="px-inset px-notch w-full resize-none px-3 py-2.5 text-[16px] leading-relaxed text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-title !text-[12px]" style={{ color: words < question.minWords ? 'var(--px-gold)' : 'var(--px-good)' }}>
              <FormattedMessage id="writing.ieltsWordCountAim" values={{ count: words, minWords: question.minWords }} />
            </span>
            <PixelBar
              className="flex-1 min-w-[120px]"
              pct={(clock.left / clock.total) * 100}
              color={clock.left < 300 ? 'var(--px-bad)' : 'var(--px-sky)'}
              label={clock.label}
            />
            {locked ? (
              <PixelButton tone="gold" onClick={() => navigate('/pro')}>
                <PixelIcon name="star" size={2} /> <FormattedMessage id="world.stelePro" />
              </PixelButton>
            ) : (
              <PixelButton tone="red" onClick={() => void score(question, essay)} disabled={scoring || words < IELTS_MIN_TO_SCORE}>
                <PixelIcon name="cap" size={2} /> <FormattedMessage id="writing.ieltsGetScore" />
              </PixelButton>
            )}
          </div>
          {locked && (
            <p className="text-[14px] text-[var(--px-gold)]">
              <FormattedMessage id={user ? 'writing.ieltsProFeature' : 'writing.ieltsSignInPro'} />
            </p>
          )}
          {history.items.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-title !text-[11px] text-[var(--px-muted)]"><FormattedMessage id="writing.ieltsRecentScores" /></span>
              {history.items.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  data-on={openId === h.id}
                  aria-expanded={openId === h.id}
                  aria-label={intl.formatMessage({ id: 'writing.ieltsOpenEssay' }, { date: intl.formatDate(h.createdAt, { day: 'numeric', month: 'short' }), band: h.bandOverall.toFixed(1) })}
                  onClick={() => { playSelect(); setOpenId(openId === h.id ? null : h.id); }}
                  className="px-pick px-notch px-2.5 py-1 px-num text-[15px]"
                  style={{ color: bandColor(h.bandOverall) }}
                >
                  {h.bandOverall.toFixed(1)}
                </button>
              ))}
              {history.hasMore && (
                <PixelChip on={false} onClick={() => void history.more()}><FormattedMessage id="writing.ieltsMoreScores" /></PixelChip>
              )}
            </div>
          )}
          {old && (
            <div className="space-y-2">
              <div className="px-inset px-notch p-3">
                <p className="px-title !text-[11px] text-[var(--px-accent)]">
                  {intl.formatDate(old.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}
                  {oldQuestion && <> · <FormattedMessage id={taskLabelId(oldQuestion)} /> · {categoryName(oldQuestion.category)}</>}
                </p>
                {oldQuestion && <p className="mt-1 text-[14px] leading-snug">{oldQuestion.prompt}</p>}
                <p className="px-title !text-[11px] text-[var(--px-muted)] mt-3"><FormattedMessage id="writing.ieltsYourEssay" /></p>
                <p className="mt-1 text-[14px] leading-relaxed whitespace-pre-wrap">{old.essay}</p>
              </div>
              <Bands result={old} task={oldQuestion?.task} />
              <div className="flex flex-wrap gap-2">
                {oldQuestion && (
                  <PixelButton tone="gold" size="sm" onClick={() => { playSelect(); desk.again(oldQuestion); }}>
                    <PixelIcon name="retry" size={2} /> <FormattedMessage id="writing.ieltsWriteAgain" />
                  </PixelButton>
                )}
                <PixelButton tone="paper" size="sm" onClick={() => setOpenId(null)}><FormattedMessage id="writing.ieltsCloseEssay" /></PixelButton>
              </div>
            </div>
          )}
        </ChatReply>
      )}
    />
  );
}
