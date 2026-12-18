import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import type { Dialogue } from '../../data/englishDialogues';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import { gradeDictation, type DictationGrade } from '../../lib/listeningRules';
import { speakText } from '../../lib/tts';
import { other, type Role } from './talkSetup';

const small = 'rounded-xl px-3 py-2 text-[13px] font-extrabold transition-colors disabled:opacity-50';

/** One of your lines: hear it, read it aloud, and see which words came through. */
function PracticeLine({ text, cue, cueRole, onGraded }: { text: string; cue?: string; cueRole: string; onGraded: (pct: number) => void }) {
  const [grade, setGrade] = useState<DictationGrade | null>(null);
  const rec = useVoiceRecorder({
    maxMs: 15000,
    onTranscript: (said) => {
      if (!said.trim()) return;
      const g = gradeDictation(text, said);
      setGrade(g);
      onGraded(g.accuracy);
    },
  });
  const recording = rec.phase === 'recording';
  const busy = rec.phase === 'requesting' || rec.phase === 'thinking';
  return (
    <div className="space-y-2">
      {cue && <p className="px-1 text-[13px] text-text-muted leading-snug"><span className="font-extrabold text-accent-purple">{cueRole}:</span> {cue}</p>}
      <p className="rounded-2xl bg-bg-primary px-4 py-3 text-[16px] leading-snug">
        {grade ? grade.words.map((w, i) => <span key={i} className={w.ok ? 'text-accent-green' : 'text-accent-red'}>{w.word} </span>) : text}
        {grade && <span className={`ml-1 text-[12px] font-extrabold ${grade.passed ? 'text-accent-green' : 'text-text-muted'}`}>{grade.accuracy}%</span>}
      </p>
      {recording && rec.live && <p className="px-1 text-[12px] italic text-text-muted">“{rec.live}”</p>}
      {rec.phase === 'denied' && <p className="px-1 text-[12px] text-accent-red"><FormattedMessage id="world.talk.micDenied" /></p>}
      <div className="flex gap-2">
        <button onClick={recording ? rec.stop : () => { setGrade(null); void rec.start(); }} disabled={busy || rec.phase === 'unsupported'}
          className={`${small} ${recording ? 'bg-accent-red text-white' : 'bg-accent-cyan text-bg-primary hover:brightness-110'}`}>
          <FormattedMessage id={recording ? 'world.talkPractiseStop' : grade ? 'world.talkPractiseAgain' : 'world.talkPractiseRead'} />
        </button>
        <button onClick={() => void speakText(text)} className={`${small} border border-border text-text-secondary hover:bg-bg-hover`}>
          <FormattedMessage id="world.talkPractiseListen" />
        </button>
      </div>
    </div>
  );
}

/** Your part of the dialogue on your own, one line at a time, before reading it together. */
export function SoloPractice({ dialogue, mine, onDone }: { dialogue: Dialogue; mine: Role; onDone: () => void }) {
  const lines = dialogue.lines.map((l, i) => ({ ...l, i })).filter((l) => l.speaker === mine);
  const [at, setAt] = useState(0);
  const [scores, setScores] = useState<Record<number, number>>({});
  const line = lines[at];
  const before = line && line.i > 0 ? dialogue.lines[line.i - 1] : undefined;

  return (
    <div className="mt-3 space-y-3 animate-fade-in">
      <div className="flex items-center gap-2">
        <p className="flex-1 text-[13px] font-extrabold text-text-secondary">
          <FormattedMessage id="world.talkPractiseTitle" values={{ role: dialogue.speakers[mine] }} />
        </p>
        <div className="flex gap-1">
          {lines.map((l, i) => (
            <button key={l.i} onClick={() => setAt(i)} aria-label={`${i + 1}`}
              className={`w-2.5 h-2.5 rounded-full ${scores[l.i] === undefined ? 'bg-bg-hover' : scores[l.i] >= 70 ? 'bg-accent-green' : 'bg-accent-red'} ${i === at ? 'ring-2 ring-accent-cyan' : ''}`} />
          ))}
        </div>
      </div>
      {line && (
        <PracticeLine key={line.i} text={line.text} cue={before?.speaker !== mine ? before?.text : undefined}
          cueRole={dialogue.speakers[other(mine)]} onGraded={(pct) => setScores((s) => ({ ...s, [line.i]: pct }))} />
      )}
      <div className="flex gap-2 pt-1">
        <button disabled={at === 0} onClick={() => setAt(at - 1)} className={`${small} border border-border text-text-secondary hover:bg-bg-hover`}>
          <FormattedMessage id="world.talkPractisePrev" />
        </button>
        <span className="flex-1" />
        {at < lines.length - 1 ? (
          <button onClick={() => setAt(at + 1)} className={`${small} bg-bg-hover hover:brightness-110`}><FormattedMessage id="world.talkPractiseNext" /></button>
        ) : (
          <button onClick={onDone} className={`${small} bg-accent-green text-bg-primary hover:brightness-110`}><FormattedMessage id="world.talkPractiseDone" /></button>
        )}
      </div>
    </div>
  );
}


