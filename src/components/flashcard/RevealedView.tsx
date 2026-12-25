import { useCallback, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { SynAnt } from '../SynAnt';
import { PeekText } from '../PeekText';
import { WordTest } from '../WordTest';
import { WordNotes } from '../WordNotes';
import { BuddyBadge } from '../BuddyBadge';
import { AnswerTally } from './AnswerTally';
import { BucketTag } from './BucketTag';
import { DefLengthToggle, ExampleList, PosChip } from './parts';
import { MoreToggle } from '../MoreToggle';
import { PhrasalVerbsCard, Syllables, UsageBadges, UsageSection, WatchOutCard } from './UsageParts';
import { useWordUsage } from '../../hooks/useWordUsage';
import { PronunciationCheck } from './PronunciationCheck';
import { canScorePronunciation } from '../../lib/pronunciation';
import { getLearnLanguage } from '../../lib/languages';
import { LEVEL_COLOR, LEVEL_LABEL_ID } from './constants';
import { peekWord } from '../../hooks/useWordPeek';
import { getMotherLanguage } from '../../lib/languages';
import { isKokoroSupported } from '../../lib/tts';
import { getTtsEngine } from '../../hooks/useTtsSettings';
import type { CardSpeech } from './useCardSpeech';
import type { VocabularyWord, WordProgress, WordSense } from '../../types';

/**
 * The card once the word is on screen — whether it was solved, given up on, or
 * opened straight from a link.
 *
 * Everything here is the full picture: the word with its doodle and
 * pronunciation, the meaning in both languages, and the material that only
 * makes sense with the answer known (phrases, family, idioms, your own answer
 * history). The left column is the word itself; the right column is what
 * surrounds it.
 */
export function RevealedView({
  wordData: word, doodle, fullDef, onToggleFullDef, speech, progress,
  isBookmarked, busy, onNext, onBookmark, onSkip,
}: {
  wordData: VocabularyWord;
  /** The word's sketch, once it has been drawn (never waited on). */
  doodle: string | null;
  fullDef: boolean;
  onToggleFullDef: () => void;
  speech: CardSpeech;
  progress: WordProgress | undefined;
  isBookmarked: boolean;
  busy: boolean;
  onNext: () => void;
  onBookmark: () => void;
  /** Drop the word for good — now that the learner has actually seen it. */
  onSkip: () => void;
}) {
  const intl = useIntl();
  // Which part of speech is on screen. Keyed by word upstream, so every card
  // opens on the primary meaning.
  const [senseIdx, setSenseIdx] = useState(0);
  const senses = word.senses ?? [];
  const wordData = useMemo(() => withSense(word, word.senses?.[senseIdx]), [word, senseIdx]);
  const definition = !fullDef && wordData.shortDefinition ? wordData.shortDefinition : wordData.definition;
  const headword = wordData.headword || wordData.word;
  const dismissed = progress?.status === 'dismissed';
  // The learner's-dictionary notes arrive a moment after the card (see
  // useWordUsage); every piece below that uses them renders nothing until then.
  const usage = useWordUsage(word.word);
  // Scored against every accent we have IPA for; English only, since that's
  // what the phonetics and the model's phone set describe.
  const ipas = Object.values(wordData.phonetics ?? {});
  const canCheck = ipas.length > 0 && getLearnLanguage().toLowerCase() === 'english' && canScorePronunciation();
  // Phrases and family open at two each; keyed by word upstream, so these
  // close again on the next card.
  // "Learn with AI", opened from the action bar. Closing hands focus back.
  const [aiOpen, setAiOpen] = useState(false);
  const aiButton = useRef<HTMLButtonElement>(null);
  const closeAi = useCallback(() => { setAiOpen(false); aiButton.current?.focus({ preventScroll: true }); }, []);
  const [allPhrases, setAllPhrases] = useState(false);
  const [allFamily, setAllFamily] = useState(false);
  const hasPhrases = (wordData.collocations?.length ?? 0) > 0;
  const hasFamily = (wordData.wordFamily?.length ?? 0) > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)] gap-4 sm:gap-5 items-start">
      {/* ── Left column ── */}
      <div className="flex flex-col gap-3 sm:gap-4">
        <div className="card-game border-accent-purple p-6 animate-bounce-in">
          <div className="flex items-start justify-between gap-4">
            {/* The doodle sits beside the word, filling space this card
                already had spare — rather than pushing the word down
                the page from a band of its own. */}
            <div className="flex items-start gap-3 sm:gap-4 min-w-0">
              {doodle && (
                <img
                  src={doodle}
                  alt={intl.formatMessage({ id: 'word.doodleAlt' }, { word: wordData.word })}
                  className="shrink-0 object-contain doodle-ink animate-fade-in w-16 h-16 sm:w-24 sm:h-24"
                />
              )}
              <div className="min-w-0">
                <h1 className="text-3xl sm:text-5xl font-display font-extrabold leading-tight text-text-primary break-words mb-1">
                  {headword}
                </h1>
                <div className="flex items-center flex-wrap gap-x-4 gap-y-1">
                  <PhoneticList wordData={wordData} />
                  <Syllables usage={usage} />
                  {/* Real people saying it — a link, not a card: few open it. */}
                  <a
                    href={`https://youglish.com/pronounce/${encodeURIComponent(wordData.word)}/english`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-text-muted hover:text-accent-red transition-colors"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M23 12s0-3.9-.5-5.8a3 3 0 0 0-2.1-2.1C18.5 3.6 12 3.6 12 3.6s-6.5 0-8.4.5A3 3 0 0 0 1.5 6.2C1 8.1 1 12 1 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 8.4.5 8.4.5s6.5 0 8.4-.5a3 3 0 0 0 2.1-2.1C23 15.9 23 12 23 12zM9.8 15.3V8.7l5.7 3.3-5.7 3.3z" />
                    </svg>
                    <FormattedMessage id="word.seeItUsed" />
                  </a>
                </div>
              </div>
            </div>
            <button
              // Only a word with several meanings needs telling how to say
              // it — "live" is /lɪv/ or /laɪv/ by tab. One meaning reads fine
              // from the spelling, and keeps the clips it already has.
              onClick={() => speech.speakWord(senses.length > 1 ? wordData.phonetics : undefined)}
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition active:scale-95 ${speech.isSpeaking
                  ? 'bg-accent-cyan text-bg-primary'
                  : 'bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20'
                }`}
              title={
                getTtsEngine() === 'kokoro' && isKokoroSupported()
                  ? intl.formatMessage({ id: 'flashcard.hearPronunciationCycle' })
                  : intl.formatMessage({ id: speech.isSpeaking ? 'flashcard.stop' : 'flashcard.hearPronunciation' })
              }
            >
              {speech.isSpeaking ? (
                <svg width="14" height="14" viewBox="0 0 10 10" fill="currentColor">
                  <rect x="0" y="0" width="4" height="10" rx="1" />
                  <rect x="6" y="0" width="4" height="10" rx="1" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
          </div>
          {/* Say it and see which sounds landed — keyed by word and sense so
              a new card (or "live" the adjective vs the verb) starts clean. */}
          {canCheck && (
            <PronunciationCheck
              key={`${wordData.word}-${senseIdx}`}
              ipas={ipas}
              word={headword}
              onHear={() => speech.speakWord(senses.length > 1 ? wordData.phonetics : undefined)}
            />
          )}
          {/* Everything that classifies the word — what it is, how hard, where
              the learner stands with it — on one row across the whole card,
              not squeezed into the column beside the doodle; where you stand
              sits at the right edge. */}
          <div className="flex items-center flex-wrap gap-1.5 mt-3">
            {senses.length > 1 ? (
              <div role="tablist" aria-label={intl.formatMessage({ id: 'word.partsOfSpeech' })} className="flex items-center gap-1">
                {senses.map((s, i) => (
                  <button
                    key={s.partOfSpeech}
                    role="tab"
                    aria-selected={i === senseIdx}
                    onClick={() => { speech.stop(); setSenseIdx(i); }}
                    className={`rounded transition-colors ${i === senseIdx ? 'ring-1 ring-accent-purple' : 'opacity-60 hover:opacity-100'}`}
                  >
                    <PosChip pos={s.partOfSpeech} className="text-[11px] block" />
                  </button>
                ))}
              </div>
            ) : wordData.partOfSpeech && <PosChip pos={wordData.partOfSpeech} className="text-[11px]" />}
            {/* A CEFR level says what "beginner" does, more precisely — so
                once it's known it replaces the coarse level, not joins it. */}
            {!usage?.cefr && (
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${LEVEL_COLOR[wordData.level]}`}>
                {LEVEL_LABEL_ID[wordData.level] ? <FormattedMessage id={LEVEL_LABEL_ID[wordData.level]} /> : wordData.level}
              </span>
            )}
            {usage && <UsageBadges usage={usage} />}
            {/* Saving a word and dropping it are occasional, so they live up
                here with what describes the word, not in the bar below. Bare
                icons, so they stay as quiet as the chips; the negative margins
                keep a finger-sized target without making the row taller, and
                line the last icon up with the card's edge. */}
            <div className="ml-auto -mr-2.5 flex items-center">
              <BucketTag word={wordData.word} progress={progress} align="right" />
              <button
                onClick={onBookmark}
                className={`w-10 h-11 -my-2.5 ml-1 flex items-center justify-center transition active:scale-90 ${isBookmarked
                    ? 'text-accent-yellow'
                    : 'text-text-muted hover:text-accent-yellow'
                  }`}
                title={intl.formatMessage({ id: isBookmarked ? 'flashcard.removeBookmark' : 'flashcard.bookmarkWord' })}
                aria-label={intl.formatMessage({ id: isBookmarked ? 'flashcard.saved' : 'flashcard.save' })}
                aria-pressed={isBookmarked}
              >
                <svg className="shrink-0" width="18" height="18" viewBox="0 0 24 24" fill={isBookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
              <button
                onClick={onSkip}
                className={`w-10 h-11 -my-2.5 flex items-center justify-center transition active:scale-90 ${dismissed
                    ? 'text-accent-red'
                    : 'text-text-muted hover:text-accent-red'
                  }`}
                title={intl.formatMessage({ id: dismissed ? 'history.showAgain' : 'flashcard.neverShowTitle' })}
                aria-label={intl.formatMessage({ id: 'flashcard.neverShow' })}
                aria-pressed={dismissed}
              >
                <Icon icon="solar:eye-closed-bold" className="text-lg shrink-0" />
              </button>
            </div>
          </div>

          {/* Definition + synonyms/antonyms — merged into the word card, rather
              than a second card stacked below it, so the word and its full
              meaning read as one panel instead of two. */}
          <div className="mt-4 pt-4 border-t-2 border-border">
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-display font-bold text-text-muted uppercase tracking-wider">
                <FormattedMessage id="flashcard.definition" />
              </h3>
              <DefLengthToggle show={Boolean(wordData.shortDefinition)} fullDef={fullDef} onToggle={onToggleFullDef} />
            </div>
            {/* The meaning is what the learner came for, so it's set larger
                than the supporting material below it. */}
            <p className="text-lg sm:text-xl font-medium text-text-primary leading-relaxed">
              <PeekText text={definition} highlight={headword} />
            </p>
            {wordData.translation && (
              <div className="mt-3 flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-accent-cyan/10 border border-accent-cyan/25">
                <Icon icon="lucide:languages" className="text-accent-cyan text-xl shrink-0" />
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold text-accent-cyan/70 uppercase tracking-wider">
                    {getMotherLanguage()}
                  </span>
                  <span className="text-base font-bold text-accent-cyan">{wordData.translation}</span>
                </div>
              </div>
            )}
            <ExampleList
              wordData={wordData}
              speakingExample={speech.speakingExample}
              onSpeak={speech.speakExample}
            />
            <SynAnt wordData={wordData} />

            {/* Collocations and family belong to the word itself, so they live
                in its card — the right column is for going further with it.
                From sm up they sit side by side, in the same two columns as
                synonyms and antonyms above; on a phone, stacked. */}
            {(hasPhrases || hasFamily) && (
            <div className="mt-3 pt-3 border-t border-border/60 grid sm:grid-cols-2 gap-x-4 gap-y-3">
            {hasPhrases && (
              <div>
                <h4 className="text-xs font-display font-bold text-text-muted uppercase tracking-wider mb-1.5">
                  <FormattedMessage id="word.commonPhrases" />
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(allPhrases ? wordData.collocations! : wordData.collocations!.slice(0, CHIP_LIMIT)).map((c) => (
                    <button
                      key={c}
                      onClick={(e) => peekWord(c, e.currentTarget)}
                      title={intl.formatMessage({ id: 'word.whatDoesMean' }, { word: c })}
                      className={WORD_CHIP}
                    >
                      {c}
                    </button>
                  ))}
                  <MoreToggle hidden={wordData.collocations!.length - CHIP_LIMIT} open={allPhrases} onToggle={() => setAllPhrases((v) => !v)} />
                </div>
              </div>
            )}
            {hasFamily && (
              <div className={hasPhrases ? 'max-sm:pt-3 max-sm:border-t max-sm:border-border/60' : ''}>
                <h4 className="text-xs font-display font-bold text-text-muted uppercase tracking-wider mb-1.5">
                  <FormattedMessage id="word.wordFamily" />
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(allFamily ? wordData.wordFamily! : wordData.wordFamily!.slice(0, CHIP_LIMIT)).map((f) => (
                    <button
                      key={`${f.word}-${f.pos}`}
                      onClick={(e) => peekWord(f.word, e.currentTarget)}
                      title={intl.formatMessage({ id: 'word.whatDoesMean' }, { word: f.word })}
                      className={`${WORD_CHIP} flex items-center gap-1.5`}
                    >
                      <span className="font-bold text-text-primary">{f.word}</span>
                      <span className="text-text-muted">{f.pos}</span>
                    </button>
                  ))}
                  <MoreToggle hidden={wordData.wordFamily!.length - CHIP_LIMIT} open={allFamily} onToggle={() => setAllFamily((v) => !v)} />
                </div>
              </div>
            )}
            </div>
            )}

            {usage && <UsageSection usage={usage} />}

            <AnswerTally progress={progress} />
          </div>
        </div>

        {/* Actions: go further with the word (AI), or on to the next one — the
            button you press every time. No "I know it" here: guessing the word
            or giving up has already recorded how well it's known, and a word
            opened from a link has its answer on screen, so saying so proves
            nothing.
            They stick to the bottom of the screen at every width: the card is
            taller than a phone and than most laptop screens too, and Next —
            pressed every card — sat below the fold. "Learn with AI" is here
            for the same reason: as a card of its own it came after everything
            else on a phone, where few people ever scrolled. */}
        <div className="flex items-stretch gap-2 sm:gap-3 sticky bottom-0 z-20 -mx-2 px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-bg-primary/85 backdrop-blur-md">
          <button
            ref={aiButton}
            onClick={() => (aiOpen ? closeAi() : setAiOpen(true))}
            aria-expanded={aiOpen}
            aria-label={intl.formatMessage({ id: 'quiz.wordTest.title' })}
            title={intl.formatMessage({ id: 'quiz.wordTest.title' })}
            className="btn-3d flex items-center justify-center gap-2 w-14 sm:w-auto sm:px-5 py-3 shrink-0 bg-accent-purple text-bg-primary"
          >
            <Icon icon="lucide:sparkles" className="text-xl shrink-0" />
            <span className="hidden sm:inline text-sm"><FormattedMessage id="quiz.wordTest.title" /></span>
          </button>
          <button
            onClick={onNext}
            disabled={busy}
            className="btn-3d flex-1 flex items-center justify-center gap-2 py-3 bg-accent-cyan text-bg-primary"
            title={intl.formatMessage({ id: 'flashcard.nextTitle' })}
          >
            <span className="text-base"><FormattedMessage id="flashcard.next" /></span>
            <svg className="shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </button>
        </div>

        {/* The learner's standing sits by the buttons that earn it, rather
            than between the word's phrases and its idioms. */}
        <BuddyBadge />
      </div>

      {/* ── Right column ── stays in view while the (now taller) word card
          scrolls past it, so the tools beside the word stay beside it. */}
      <div className="lg:sticky lg:top-20">
        <WordTest wordData={wordData} open={aiOpen} onClose={closeAi} />
        {/* The AI panel takes this column over while it's open. Hidden, not
            unmounted: a half-written note has to survive it. */}
        <div className={`space-y-4 ${aiOpen ? 'lg:hidden' : ''}`}>
        {usage && <WatchOutCard usage={usage} />}
        {usage && <PhrasalVerbsCard usage={usage} />}
        {/* Idioms — popular fixed expressions containing the word */}
        {(wordData.idioms?.length ?? 0) > 0 && (
          <IdiomsCard key={`${wordData.word}-${wordData.idioms?.[0].idiom}`} idioms={wordData.idioms!} />
        )}

        <WordNotes word={wordData.word} />
        </div>
      </div>
    </div>
  );
}

// One look for every word chip on the card (phrases, family). Colour is kept
// for state — bucket, level, right/wrong — so it still means something.
/** Phrase and family chips shown before "Show more". */
const CHIP_LIMIT = 2;
const WORD_CHIP =
  'text-xs px-2.5 py-1 rounded-full bg-bg-tertiary text-text-secondary border border-border hover:text-accent-cyan hover:border-accent-cyan/40 transition-all cursor-pointer';

// Preferred accents to show, with a flag + label per locale.
const ACCENT_LABELS: { locale: string; label: string; flag: string }[] = [
  { locale: 'en-US', label: 'US', flag: '🇺🇸' },
  { locale: 'en-GB', label: 'UK', flag: '🇬🇧' },
];

/** Per-accent pronunciations, keyed by locale. Accents that share the same IPA
 *  are combined (both flags, one transcription). */
export function PhoneticList({ wordData }: { wordData: Pick<VocabularyWord, 'phonetics'> }) {
  const map = wordData.phonetics ?? {};
  // Group accents by identical IPA, preserving the ACCENT_LABELS order.
  const groups: { ipa: string; accents: typeof ACCENT_LABELS }[] = [];
  for (const a of ACCENT_LABELS) {
    const ipa = map[a.locale];
    if (!ipa) continue;
    const existing = groups.find((g) => g.ipa === ipa);
    if (existing) existing.accents.push(a);
    else groups.push({ ipa, accents: [a] });
  }
  if (groups.length === 0) return null;
  return (
    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-sm font-code text-text-muted">
      {groups.map((g) => (
        <span key={g.ipa} className="flex items-center gap-1.5" title={g.accents.map((a) => a.label).join(' / ')}>
          <span className="text-base leading-none" aria-label={g.accents.map((a) => a.label).join(' / ')}>
            {g.accents.map((a) => a.flag).join('')}
          </span>
          {g.ipa}
        </span>
      ))}
    </div>
  );
}

/**
 * Popular idioms containing the word. The server returns them ranked by how
 * often they're heard in everyday speech, so the top 2 are shown and the rest
 * sit behind a toggle. Rendered with key={word} so the toggle resets on every
 * new card.
 */
function IdiomsCard({ idioms }: { idioms: NonNullable<VocabularyWord['idioms']> }) {
  const intl = useIntl();
  const [showAll, setShowAll] = useState(false);
  // A word's idiom links accumulate across generations and the backfill, so the
  // same expression can arrive twice under slightly different text ("a piece of
  // cake" / "piece of cake"). Two entries that only differ in an article or
  // punctuation read as a bug, so keep the first (highest ranked) of each.
  const list = useMemo(() => {
    const seen = new Set<string>();
    return idioms.filter((i) => {
      const key = i.idiom
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\b(?:a|an|the|to|one'?s|someone'?s)\b/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [idioms]);
  const visible = showAll ? list : list.slice(0, 2);
  const hidden = list.length - 2;
  return (
    <div className="card-game p-4 sm:p-5">
      <h3 className="text-xs font-display font-bold text-text-muted uppercase tracking-wider mb-3">
        <FormattedMessage id="word.idioms" />
      </h3>
      <div className="space-y-3">
        {visible.map((i) => (
          <div key={i.idiom}>
            <button
              onClick={(e) => peekWord(i.idiom, e.currentTarget)}
              title={intl.formatMessage({ id: 'word.whatDoesMean' }, { word: i.idiom })}
              className="text-sm font-bold text-accent-pink hover:underline text-left cursor-pointer"
            >
              {i.idiom}
            </button>
            <p className="text-xs text-text-secondary">{i.meaning}</p>
            {i.example && (
              <p className="text-xs text-text-muted italic mt-0.5">“{i.example}”</p>
            )}
          </div>
        ))}
      </div>
      {hidden > 0 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="mt-3 text-xs font-bold text-text-muted hover:text-accent-pink transition-colors cursor-pointer"
        >
          {showAll
            ? <FormattedMessage id="word.showLess" />
            : <FormattedMessage id="word.showMore" values={{ count: hidden }} />}
        </button>
      )}
    </div>
  );
}

/**
 * The word as one of its parts of speech: the meaning-specific fields swapped
 * for that sense's, everything about the word itself (family, phrases, level)
 * left alone. A missing sense is the word as it came.
 */
function withSense(word: VocabularyWord, sense: WordSense | undefined): VocabularyWord {
  if (!sense) return word;
  return {
    ...word,
    partOfSpeech: sense.partOfSpeech,
    phonetics: sense.phonetics ?? word.phonetics,
    definition: sense.definition,
    shortDefinition: sense.shortDefinition,
    translation: sense.translation,
    examples: sense.examples,
  };
}
