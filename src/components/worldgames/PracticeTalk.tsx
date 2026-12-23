import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useScriptPlayer, type ScriptLine, type Speaker } from '../../hooks/useScriptPlayer';
import { useWordDialogue } from '../../hooks/useWordDialogue';
import { playCorrect } from '../../lib/sfx';
import type { VocabularyWord } from '../../types';
import { turnRows, useHandsFree, useShadowing, useTurnLog } from '../scriptPractice';
import { tone } from '../pronunciation/styles';
import { PixelButton, PixelChip, PixelIcon, PixelLoader } from './pixel';
import { PX_TONE, PxSounds, PxWordChip } from './PxPronunciation';
import { PxTurnTake } from './RolePlayTakes';

// The word in a short AI-written conversation, to hear and then to say — the
// card's "Learn with AI" conversation (WordDialogue) in the world's dress. The
// conversation, the player, the recorder and the scoring are the app's own.

export function PracticeTalk({ word, active }: {
  word: VocabularyWord;
  /** On screen. Leaving it ends whatever is playing or recording. */
  active: boolean;
}) {
  const intl = useIntl();
  const { lines, failed, reason, retry, renew } = useWordDialogue(word.word);
  if (lines) return <Talk lines={lines} word={word.word} active={active} onNew={renew} />;
  if (!failed) return <PixelLoader label={<FormattedMessage id="world.practiceTalk" />} />;
  return (
    <div className="space-y-3">
      <p className="text-[15px] text-[var(--px-bad)]">{reason ?? intl.formatMessage({ id: 'quiz.wordTest.examplesFailed' })}</p>
      <PixelButton tone="sky" onClick={retry}><PixelIcon name="retry" size={2} /> <FormattedMessage id="flashcard.tryAgain" /></PixelButton>
    </div>
  );
}

/** Text with the word itself standing out wherever it turns up. */
export function PxHighlight({ text, word }: { text: string; word: string }) {
  const safe = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.split(new RegExp(`(${safe})`, 'gi')).map((part, i) =>
    i % 2 ? <strong key={i} className="text-[var(--px-gold)]">{part}</strong> : part);
}

function Talk({ lines, word, active, onNew }: { lines: ScriptLine[]; word: string; active: boolean; onNew: () => void }) {
  const intl = useIntl();
  // The conversation gives A every line that uses the word, so that's the part to take.
  const [me, setMe] = useState<Speaker>('a');
  // A run is asked for here and started by the effect below: the player stops
  // itself when the part changes, so it can only start once that has settled.
  const [run, setRun] = useState({ speaking: false, n: 0 });
  const [openLine, setOpenLine] = useState<number | null>(null);
  const [pickedWord, setPickedWord] = useState(0);
  const [shadow, setShadow] = useShadowing();
  const [handsFree] = useHandsFree();

  const log = useTurnLog();
  const { fresh, finish: endRun } = log;
  const finish = useCallback(() => { if (run.speaking) { endRun(); playCorrect(); } }, [run.speaking, endRun]);
  const player = useScriptPlayer(lines, run.speaking ? me : null, finish, shadow);
  const { playFrom, stop, running, index } = player;
  const waiting = player.status === 'waiting';
  const speaking = running && run.speaking;

  const started = useRef(0);
  useEffect(() => {
    if (run.n === started.current) return;
    started.current = run.n;
    void playFrom(0);
  }, [run, playFrom]);
  useEffect(() => { if (!active) stop(); }, [active, stop]);

  const start = (speak: boolean) => {
    if (speak) { fresh(); setOpenLine(null); }
    setRun((r) => ({ speaking: speak, n: r.n + 1 }));
  };
  const swap = () => { fresh(); setOpenLine(null); setMe(me === 'a' ? 'b' : 'a'); };

  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (index < 0) return;
    listRef.current?.querySelector(`[data-line="${index}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [index, waiting]);

  const { rows, avg } = useMemo(() => turnRows(lines, log.results, true), [lines, log.results]);
  const done = log.finished && !running;

  return (
    <div className="space-y-3">
      <div ref={listRef} className="space-y-2 max-h-[34vh] overflow-y-auto pr-1">
        {lines.map((l, i) => {
          const mine = l.speaker === me;
          const row = rows.find((r) => r.i === i);
          const detail = row?.r.detail;
          const open = openLine === i && !!detail;
          return (
            <div
              key={i}
              data-line={i}
              className={`px-notch px-3 py-2 ${mine ? 'ml-6 sm:ml-10 bg-[#16393b]' : 'mr-6 sm:mr-10 bg-[#2a221c]'}`}
              style={{ boxShadow: `inset 0 0 0 2px var(--px-ink)${running && index === i ? ', inset 0 0 0 4px var(--px-gold)' : ''}` }}
            >
              <div className="flex items-start gap-2">
                <button
                  // Playing one line ends a run, so not in the middle of speaking.
                  onClick={() => { if (!speaking) void player.playLine(i); }}
                  title={intl.formatMessage({ id: 'speaking.listenLine' })}
                  className="flex-1 min-w-0 flex items-start gap-2 text-left text-[15px] leading-snug"
                >
                  <PixelIcon name="speaker" size={1} className="shrink-0 mt-1.5 text-[var(--px-sky)]" />
                  <span><PxHighlight text={l.text} word={word} /></span>
                </button>
                {row && row.value !== null && (
                  <button
                    onClick={() => { setOpenLine(open ? null : i); setPickedWord(0); }}
                    disabled={!detail}
                    aria-expanded={open}
                    aria-label={intl.formatMessage({ id: 'quiz.wordTest.lineScore' }, { score: row.value })}
                    className={`px-num text-[22px] leading-none shrink-0 ${PX_TONE[tone(row.value)].text}`}
                  >
                    {row.value}
                  </button>
                )}
              </div>
              {open && (
                <div className="mt-2">
                  <div className="flex flex-wrap gap-1.5">
                    {detail.words.map((w, k) => <PxWordChip key={k} word={w} active={pickedWord === k} onClick={() => setPickedWord(k)} />)}
                  </div>
                  {(detail.words[pickedWord]?.phones.length ?? 0) > 0 && <PxSounds phones={detail.words[pickedWord].phones} />}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {speaking && waiting ? (
        <div className="flex items-center gap-3">
          <PxTurnTake key={index} say={lines[index].text} scripted onAnswered={() => {}} onResult={(r) => log.record(index, r)} onContinue={handsFree ? player.resume : undefined} />
          <PixelButton tone="red" className="shrink-0" onClick={player.resume}><FormattedMessage id="world.rpContinue" /></PixelButton>
        </div>
      ) : running ? (
        <PixelButton tone="paper" block onClick={stop}><PixelIcon name="close" size={2} /> <FormattedMessage id="speaking.stop" /></PixelButton>
      ) : (
        <>
          {done && (
            <p className="px-title text-[var(--px-good)]">
              {avg === null
                ? <FormattedMessage id="quiz.wordTest.spoken" />
                : <FormattedMessage id="quiz.wordTest.spokenScore" values={{ score: <span className={PX_TONE[tone(avg)].text}>{avg}</span> }} />}
            </p>
          )}
          <div className="flex gap-2">
            <PixelButton tone="paper" className="flex-1" onClick={() => start(false)}>
              <PixelIcon name="speaker" size={2} /> <FormattedMessage id="conversation.listen" />
            </PixelButton>
            <PixelButton tone="red" className="flex-1" onClick={() => start(true)}>
              <PixelIcon name={done ? 'retry' : 'mic'} size={2} /> <FormattedMessage id={done ? 'speaking.summaryAgain' : 'quiz.wordTest.speak'} />
            </PixelButton>
          </div>
        </>
      )}
      {!running && (
        <div className="flex flex-wrap gap-1.5">
          <PixelChip on={shadow} onClick={() => setShadow(!shadow)}><FormattedMessage id="quiz.wordTest.hearFirst" /></PixelChip>
          <PixelChip on={false} onClick={swap}><FormattedMessage id="quiz.wordTest.swap" /></PixelChip>
          <PixelChip on={false} onClick={onNew}><FormattedMessage id="quiz.wordTest.newConversationTitle" /></PixelChip>
        </div>
      )}
    </div>
  );
}
