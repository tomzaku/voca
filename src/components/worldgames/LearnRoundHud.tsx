import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { useLearnRound } from '../../hooks/useLearnRound';
import { useGameScore } from '../../hooks/useGameScore';
import { useWordDoodle } from '../../hooks/useWordDoodle';
import { useIsPro } from '../../hooks/useProStatus';
import { choiceOptions, guessMatches } from '../../lib/learnRules';
import { getActiveWordList } from '../../lib/wordService';
import { familyForms, maskAnswer } from '../../lib/answerMask';
import { canScorePronunciation } from '../../lib/pronunciation';
import { getLearnLanguage } from '../../lib/languages';
import { SAY_PASS } from '../../lib/course';
import { speakText, stopSpeaking } from '../../lib/tts';
import { playCorrect, playSelect, playWrong } from '../../lib/sfx';
import type { VocabularyWord } from '../../types';
import { HudCenter, HudSlot, PixelButton, PixelIcon, PixelLoader } from './pixel';
import { ChatAnswers, ChatReply, KeeperChat } from './KeeperChat';
import { PxSayWord } from './PxPronunciation';
import { PxWordReveal } from './PxWordReveal';

// One Learn round after another, as a chat with the vocabulary keeper: what
// they say (the question, and what helps you answer it) is their bubble on
// the left under their name, your reply is yours on the right — so it's never
// in doubt who a box belongs to (KeeperChat). The word is shown in full once it's answered. Two ways of
// asking — pick the word out of four from its meaning, or (a word you've
// already picked out once) say it aloud, which can be turned down when
// there's nowhere to talk. Picking and grading are the flash card's
// (useLearnRound); the buildings that use this — Tàng Thư Lâu's desk, Thiên
// Mụ's review — bring their own top bar and what to show when nothing's left.

export type LearnRound = ReturnType<typeof useLearnRound>;

const SKILL = 'vocabulary';

// Whether your own language's word is kept back while you guess — harder,
// since the meaning then has to be read in the language you're learning. A
// per-device habit, like a remembered tab, so it lives in localStorage.
const HIDE_KEY = 'voca.world.hideTranslation';
function useHideTranslation(): [boolean, () => void] {
  const [hide, setHide] = useState(() => {
    try { return localStorage.getItem(HIDE_KEY) === '1'; } catch { return false; }
  });
  const toggle = () => setHide((h) => {
    try { localStorage.setItem(HIDE_KEY, h ? '0' : '1'); } catch { /* private mode: just for this sitting */ }
    return !h;
  });
  return [hide, toggle];
}
/** How long the keeper's verdict stays up before the word is shown in full. */
const VERDICT_MS = 1100;

export function LearnRoundHud({ round, top, empty }: { round: LearnRound; top: ReactNode; empty: ReactNode }) {
  const { win, breakStreak } = useGameScore();
  const { phase, wordData, answer, game } = round;
  // Drawn (or found) in the background: the question never waits for it.
  const { isPro } = useIsPro();
  const doodle = useWordDoodle(wordData ?? null, isPro);

  const sayAnswer = () => { stopSpeaking(); setTimeout(() => speakText(answer), 250); };
  const solve = () => { win(); sayAnswer(); round.solve(); };
  const giveUp = () => { breakStreak(); sayAnswer(); round.giveUp(); };

  // Enter moves on once the word is revealed.
  useEffect(() => {
    if (phase !== 'solved' && phase !== 'gaveUp') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); void round.next(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, round]);

  useEffect(() => () => stopSpeaking(), []);

  if (phase === 'loading') return <>{top}<HudCenter><PixelLoader label={<FormattedMessage id="world.loading" />} /></HudCenter></>;
  if (phase === 'empty' || !wordData) return <>{top}{empty}</>;

  if (phase === 'solved' || phase === 'gaveUp') {
    return <>{top}<Reveal wordData={wordData} solved={phase === 'solved'} onNext={() => void round.next()} /></>;
  }

  return (
    <>
      {top}
      {game === 'speak'
        ? <SayRound key={wordData.word} wordData={wordData} answer={answer} doodle={doodle} onSolve={solve} onMiss={round.miss} onPass={round.pass} />
        : <ChoiceRound key={wordData.word} wordData={wordData} answer={answer} doodle={doodle} onSolve={solve} onMiss={() => { round.miss(); giveUp(); }} />}
    </>
  );
}

/** The word's picture, on a pale card so its dark ink reads on the HUD. */
function Picture({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="shrink-0 w-[72px] h-[72px] sm:w-24 sm:h-24 object-contain px-notch bg-[#f6efdc] p-1.5" />;
}

// ── Pick it out: the keeper gives the meaning, you choose the word among
//    four (tap, or 1–4). One guess — then they say whether it was. ──
function ChoiceRound({ wordData, answer, doodle, onSolve, onMiss }: {
  wordData: VocabularyWord;
  answer: string;
  doodle: string | null;
  onSolve: () => void;
  onMiss: () => void;
}) {
  const intl = useIntl();
  const options = useMemo(() => choiceOptions(answer, getActiveWordList().map((w) => w.word)), [answer]);
  const [picked, setPicked] = useState<string | null>(null);
  const [hideTranslation, toggleTranslation] = useHideTranslation();
  // Kept back only while guessing: once you've answered, it's part of the answer.
  const hidden = hideTranslation && picked === null;
  // The word is blanked wherever the text would say it — AI-written
  // definitions and examples often do.
  const forms = familyForms(wordData.wordFamily);
  const mask = (text: string) => maskAnswer(text, answer, forms);
  const example = wordData.examples[0];
  const right = picked !== null && guessMatches(picked, answer);

  const pick = (opt: string) => {
    if (picked) return;
    setPicked(opt);
    const ok = guessMatches(opt, answer);
    if (ok) playCorrect(); else playWrong();
    // Let the keeper's verdict be read before the round moves on.
    setTimeout(() => (ok ? onSolve() : onMiss()), VERDICT_MS);
  };

  useEffect(() => {
    if (picked) return;
    const onKey = (e: KeyboardEvent) => {
      const byNumber = options[Number(e.key) - 1];
      if (byNumber) { e.preventDefault(); pick(byNumber); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const line = picked === null
    ? intl.formatMessage({ id: 'world.askChoice' }, { clue: mask(wordData.shortDefinition?.trim() || wordData.definition) })
    : intl.formatMessage({ id: right ? 'world.askRight' : 'world.askWrong' }, { word: answer });

  return (
    <KeeperChat
      skill={SKILL}
      line={line}
      // What helps the meaning land: its picture, your own language's word
      // for it, and a sentence it's used in.
      shows={(doodle || wordData.translation || example) && (
        <div className="flex items-center gap-3">
          {doodle && <Picture src={doodle} alt={intl.formatMessage({ id: 'world.learnPictureAlt' })} />}
          <div className="min-w-0">
            {wordData.partOfSpeech && <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--px-muted)]">{wordData.partOfSpeech}</p>}
            {wordData.translation && (
              <p className="flex items-center gap-2 text-[17px] font-bold text-[var(--px-sky)] leading-snug">
                {hidden
                  ? <span className="text-[14px] font-semibold text-[var(--px-muted)]"><FormattedMessage id="world.askTranslationHidden" /></span>
                  : <span className="min-w-0">{wordData.translation}</span>}
                <button
                  onClick={(e) => { e.stopPropagation(); playSelect(); toggleTranslation(); }}
                  aria-pressed={hideTranslation}
                  title={intl.formatMessage({ id: hideTranslation ? 'world.askTranslationShow' : 'world.askTranslationHide' })}
                  aria-label={intl.formatMessage({ id: hideTranslation ? 'world.askTranslationShow' : 'world.askTranslationHide' })}
                  className={`shrink-0 p-1 rounded hover:text-[var(--px-gold)] ${hideTranslation ? 'text-[var(--px-gold)]' : 'text-[var(--px-muted)] opacity-70'}`}
                >
                  <PixelIcon name="eye" size={2} />
                </button>
              </p>
            )}
            {example && <p className="mt-1 text-[14px] italic leading-snug text-[var(--px-muted)]">“{mask(example)}”</p>}
          </div>
        </div>
      )}
      reply={(
        <ChatAnswers compact>
          {options.map((opt, i) => {
            const state = picked === null ? 'idle' : guessMatches(opt, answer) ? 'good' : opt === picked ? 'bad' : 'dim';
            return <HudSlot key={opt} hotkey={String(i + 1)} state={state} onClick={() => pick(opt)}>{opt}</HudSlot>;
          })}
        </ChatAnswers>
      )}
    />
  );
}

// ── Say it aloud: the word is shown, with how it's said and what it means,
//    and the keeper asks to hear it. Where this device can score a voice
//    (desktop), a good enough try answers the round; elsewhere you say it and
//    tell them so. Either way it can be turned down — nowhere to talk — and
//    a try that falls short is never held against the word. ──
function SayRound({ wordData, answer, doodle, onSolve, onMiss, onPass }: {
  wordData: VocabularyWord;
  answer: string;
  doodle: string | null;
  onSolve: () => void;
  onMiss: () => void;
  onPass: () => void;
}) {
  const intl = useIntl();
  const ipas = Object.values(wordData.phonetics ?? {});
  const scored = getLearnLanguage().toLowerCase() === 'english' && canScorePronunciation() && ipas.length > 0;
  const [score, setScore] = useState<number | null>(null);
  const passed = score !== null && score >= SAY_PASS;
  const hear = () => { stopSpeaking(); void speakText(answer); };

  // They say it first, so it's heard before it's asked for.
  useEffect(() => {
    const t = setTimeout(() => { void speakText(answer); }, 400);
    return () => clearTimeout(t);
  }, [answer]);

  const onScore = (s: number) => {
    setScore(s);
    if (s >= SAY_PASS) { playCorrect(); setTimeout(onSolve, VERDICT_MS); } else onMiss();
  };

  const line = intl.formatMessage(
    { id: score === null ? 'world.askSay' : passed ? 'world.askSaidWell' : 'world.askSayAgain' },
    { word: answer },
  );

  return (
    <KeeperChat
      skill={SKILL}
      line={line}
      shows={(
        <div className="flex items-center gap-3.5">
          {doodle && <Picture src={doodle} alt={intl.formatMessage({ id: 'world.learnPictureAlt' })} />}
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="px-num text-[36px] sm:text-[44px] leading-none text-[var(--px-gold)] break-all">{answer}</span>
              <button onClick={hear} className="text-[var(--px-sky)]" aria-label={answer} title={intl.formatMessage({ id: 'world.askHear' })}>
                <PixelIcon name="speaker" size={3} />
              </button>
            </div>
            <p className="mt-1 flex flex-wrap gap-x-3 text-[15px] text-[var(--px-muted)]">
              {[...new Set(ipas)].slice(0, 2).map((ipa) => <span key={ipa}>/{ipa}/</span>)}
              {wordData.partOfSpeech && <span>{wordData.partOfSpeech}</span>}
            </p>
            {wordData.translation && <p className="mt-1 text-[16px] font-bold text-[var(--px-sky)] leading-snug">{wordData.translation}</p>}
            <p className="text-[14px] leading-snug text-[#dfe3ef]">{wordData.shortDefinition?.trim() || wordData.definition}</p>
          </div>
        </div>
      )}
      reply={(
        <ChatReply>
          {scored && <PxSayWord ipas={ipas} word={answer} onScore={onScore} />}
          {!passed && (
            <div className="flex flex-wrap justify-end gap-2">
              <PixelButton tone="paper" onClick={() => { playSelect(); onPass(); }}>
                <FormattedMessage id={score === null ? 'world.askNotNow' : 'world.askMoveOn'} />
              </PixelButton>
              {!scored && (
                <PixelButton tone="jade" onClick={() => { playCorrect(); onSolve(); }}>
                  <PixelIcon name="mic" size={2} /> <FormattedMessage id="world.askSaidIt" />
                </PixelButton>
              )}
            </div>
          )}
        </ChatReply>
      )}
    />
  );
}

// ── The word, once it's answered or passed on: the flash card's full picture ──
function Reveal({ wordData, solved, onNext }: { wordData: VocabularyWord; solved: boolean; onNext: () => void }) {
  return (
    <HudCenter wide>
      <p className={`px-title mb-1 ${solved ? 'text-[var(--px-good)]' : 'text-[var(--px-bad)]'}`}>
        {solved ? <FormattedMessage id="games.correct" /> : <FormattedMessage id="world.learnTheWord" />}
      </p>
      <PxWordReveal key={wordData.word} word={wordData} />
      {/* Pinned to the panel's bottom edge, like the flash card's action bar:
          the word now runs taller than a phone, and Next is pressed every
          time. On a wrapper, since .px-btn's own position: relative would
          beat a sticky class on the button. */}
      <div className="sticky bottom-0 z-10 -mx-[15px] -mb-5 mt-4 px-[15px] pt-3 pb-5 bg-[var(--px-paper)] border-t-2 border-[#5a4630]/60">
        <PixelButton tone="red" block onClick={onNext}>
          <FormattedMessage id="flashcard.nextWord" /> <span className="max-sm:hidden">↵</span>
        </PixelButton>
      </div>
    </HudCenter>
  );
}
