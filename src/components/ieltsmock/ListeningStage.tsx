import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { ieltsListeningSections, type IeltsListeningSection } from '../../data/englishListening';
import { finishPlanTask } from '../../hooks/useCourse';
import type { IeltsSitting } from '../../hooks/useIeltsSitting';
import { recordResults } from '../../hooks/useIeltsResults';
import { useIeltsListeningProgress } from '../../hooks/useListeningProgress';
import { useScriptPlayer } from '../../hooks/useScriptPlayer';
import { pickFresh, playedThrough, type Sitting } from '../../lib/ieltsSitting';
import { assignVoices, scoreAnswers } from '../../lib/listeningRules';
import { RECORDING_VOICES } from '../../lib/tts';
import { BAR_BUTTON, HandIn, StageBar } from './StageBar';

// The mock test's Listening: four recordings, each heard once and without its
// transcript, which is what the practice page can't ask of anyone.

const SECTIONS = ['Section 1', 'Section 2', 'Section 3', 'Section 4'] as const;

function draw(): NonNullable<Sitting['listening']> {
  const done = useIeltsListeningProgress.getState().questions;
  const picked = SECTIONS.map((n) => pickFresh(ieltsListeningSections.filter((s) => s.section === n), done));
  return { ids: picked.map((s) => s.id), answers: picked.map((s) => s.questions.map(() => null)), heard: 0, at: 0 };
}

export function ListeningStage({ test, userId, onExit }: { test: IeltsSitting; userId: string; onExit: () => void }) {
  const { sitting, update } = test;
  const part = sitting?.listening;
  useEffect(() => { if (!part) update((s) => (s.listening ? s : { ...s, listening: draw() })); }, [part, update]);
  if (!sitting || !part) return null;
  const sections = part.ids.flatMap((id) => ieltsListeningSections.find((s) => s.id === id) ?? []);
  if (sitting.done.includes('listening')) return <Review sections={sections} answers={part.answers} onExit={onExit} />;

  const at = Math.min(part.at, sections.length - 1);
  const change = (to: Partial<typeof part>) => update((s) => (s.listening ? { ...s, listening: { ...s.listening, ...to } } : s));
  const handIn = () => {
    const now = test.current()?.listening;
    if (!now || test.current()?.done.includes('listening')) return;
    const when = Date.now();
    const scores = sections.map((s, i) => ({ correct: scoreAnswers(s.questions, now.answers[i]), total: s.questions.length }));
    recordResults(userId, sections.map((s, i) => ({ skill: 'listening', itemId: s.id, at: when, mock: sitting.id, score: scores[i] })));
    sections.forEach((s, i) => useIeltsListeningProgress.getState().markPracticed(s.id, scores[i]));
    finishPlanTask('ielts-listening');
    test.finish('listening');
    window.scrollTo({ top: 0 });
  };

  return (
    <Section
      key={sections[at].id}
      s={sections[at]}
      n={at + 1}
      last={at === sections.length - 1}
      heard={part.heard > at}
      onHeard={() => change({ heard: at + 1 })}
      answers={part.answers[at]}
      onAnswer={(q, a) => update((s) => (s.listening ? { ...s, listening: { ...s.listening, answers: s.listening.answers.map((list, i) => (i === at ? list.map((x, j) => (j === q ? a : x)) : list)) } } : s))}
      blank={part.answers.flat().filter((a) => a === null).length}
      onNext={() => { change({ at: at + 1 }); window.scrollTo({ top: 0 }); }}
      onHandIn={handIn}
    />
  );
}

function Section({ s, n, last, heard, onHeard, answers, onAnswer, blank, onNext, onHandIn }: {
  s: IeltsListeningSection; n: number; last: boolean; heard: boolean; onHeard: () => void;
  answers: (number | null)[]; onAnswer: (question: number, answer: number) => void;
  /** In the whole test, not just here. */
  blank: number;
  onNext: () => void; onHandIn: () => void;
}) {
  const lines = useMemo(() => {
    const voice = assignVoices(s.transcript.map((l) => l.speaker), RECORDING_VOICES);
    return s.transcript.map((l) => ({ speaker: 'a' as const, text: l.text, voice: voice[l.speaker] }));
  }, [s.transcript]);
  const [failed, setFailed] = useState(false);
  const startedAt = useRef(0);
  const player = useScriptPlayer(lines, null, () => {
    if (playedThrough(lines, (Date.now() - startedAt.current) / 1000)) onHeard();
    else setFailed(true);
  });
  const play = () => { setFailed(false); startedAt.current = Date.now(); void player.playFrom(0); };

  return (
    <>
      <div className="rounded-2xl border border-border bg-bg-card p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <h2 className="flex-1 text-xl font-extrabold text-text-primary"><FormattedMessage id="ielts.section" values={{ n }} /></h2>
          {heard ? (
            <span className="flex items-center gap-1.5 text-sm font-bold text-accent-green"><Icon icon="lucide:check" width={16} /> <FormattedMessage id="ielts.heard" /></span>
          ) : player.running ? (
            <span role="status" className="flex items-center gap-1.5 text-sm font-bold text-accent-cyan">
              <Icon icon={player.status === 'loading' ? 'lucide:loader-circle' : 'lucide:volume-2'} width={16} className={player.status === 'loading' ? 'animate-spin' : 'animate-pulse'} /> <FormattedMessage id="ielts.playing" />
            </span>
          ) : (
            <button onClick={play} className={BAR_BUTTON}><Icon icon="lucide:play" width={15} /> <FormattedMessage id="ielts.play" /></button>
          )}
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-bg-tertiary overflow-hidden" aria-hidden>
          <div className="h-full bg-accent-cyan transition-[width] duration-500" style={{ width: `${heard ? 100 : player.index < 0 ? 0 : ((player.index + 1) / lines.length) * 100}%` }} />
        </div>
        {failed && <p role="alert" className="mt-3 text-sm text-accent-red"><FormattedMessage id="ielts.playFailed" /></p>}

        <ol className="mt-5 space-y-6">
          {s.questions.map((q, i) => (
            <li key={q.question}>
              <p className="text-sm font-bold text-text-primary leading-relaxed">{(n - 1) * s.questions.length + i + 1}. {q.question}</p>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2" role="group" aria-label={q.question}>
                {q.options.map((o, j) => (
                  <button key={o} onClick={() => onAnswer(i, j)} aria-pressed={answers[i] === j} className={`px-3 py-2 rounded-lg border text-left text-sm cursor-pointer transition-colors ${answers[i] === j ? 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan' : 'border-border text-text-secondary hover:border-text-muted/50 hover:text-text-primary'}`}>{o}</button>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <StageBar answered={answers.filter((a) => a !== null).length} total={answers.length}>
        {!last ? <button onClick={onNext} disabled={!heard} className={BAR_BUTTON}><FormattedMessage id="ielts.next" /> <Icon icon="lucide:arrow-right" width={16} /></button>
          : heard && <HandIn blank={blank} onHandIn={onHandIn} />}
      </StageBar>
    </>
  );
}

function Review({ sections, answers, onExit }: { sections: IeltsListeningSection[]; answers: (number | null)[][]; onExit: () => void }) {
  return (
    <>
      <div className="space-y-4">
        {sections.map((s, n) => (
          <section key={s.id} className="rounded-2xl border border-border bg-bg-card p-4 sm:p-6">
            <h2 className="flex items-baseline justify-between gap-3 text-base font-extrabold text-text-primary">
              {s.title} <span className="tabular-nums text-accent-green">{scoreAnswers(s.questions, answers[n])}/{s.questions.length}</span>
            </h2>
            <ol className="mt-3 space-y-3">
              {s.questions.map((q, i) => {
                const given = answers[n][i], right = given === q.correctIndex;
                return (
                  <li key={q.question} className="flex gap-2.5 text-sm">
                    <Icon icon={right ? 'lucide:check' : 'lucide:x'} width={16} className={`mt-0.5 shrink-0 ${right ? 'text-accent-green' : 'text-accent-red'}`} />
                    <div>
                      <p className="text-text-primary">{q.question}</p>
                      <p className="mt-0.5">
                        {!right && given !== null && <><s className="text-accent-red">{q.options[given]}</s>{' '}</>}
                        <b className="text-accent-green">{q.options[q.correctIndex]}</b>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <details className="mt-4 border-t border-border pt-3">
              <summary className="text-sm font-bold text-text-secondary cursor-pointer"><FormattedMessage id="ielts.transcript" /></summary>
              <div className="mt-2 space-y-2">
                {s.transcript.map((l, i) => <p key={i} className="text-sm text-text-secondary leading-relaxed"><b className="text-text-primary">{l.speaker}:</b> {l.text}</p>)}
              </div>
            </details>
          </section>
        ))}
      </div>
      <StageBar><button onClick={onExit} className={BAR_BUTTON}><FormattedMessage id="ielts.done" /></button></StageBar>
    </>
  );
}
