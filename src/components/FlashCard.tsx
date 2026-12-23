import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { t } from '../i18n';
import { useVocabularyStore } from '../hooks/useVocabulary';
import { useCollections, hasChosenCollection } from '../hooks/useCollections';
import { useProgressQuery, type Filter } from '../hooks/useProgressQuery';
import { getCollection } from '../lib/collections';
import { useAuth } from '../hooks/useAuth';
import {
  generateWordData,
  keyBySearchResult,
  pickNextWords,
  recentCachedWords,
  UnknownWordError,
} from '../lib/wordService';
import { clearPrefetchQueue, dequeue, fillPrefetchQueue, getPrefetchedWords } from '../lib/prefetchService';
import { useGuessGame } from '../hooks/useGuessGame';
import { useGameScore } from '../hooks/useGameScore';
import { useLearnRecorder } from '../hooks/useLearnRound';
import { useWordDoodle } from '../hooks/useWordDoodle';
import { useIsPro } from '../hooks/useProStatus';
import { ApiError } from '../lib/api';
import { stopSpeaking } from '../lib/tts';
import { encodeWord, decodeWord } from '../lib/wordCode';
import { SimilarWords } from './SimilarWords';
import { GuessView } from './flashcard/GuessView';
import { RevealedView } from './flashcard/RevealedView';
import { PreviewView } from './flashcard/PreviewView';
import { HistoryStrip } from './flashcard/HistoryStrip';
import { LoadErrorDialog } from './flashcard/LoadErrorDialog';
import { StartPicker } from './flashcard/StartPicker';
import { useCardSpeech } from './flashcard/useCardSpeech';
import { FULL_DEF_KEY } from './flashcard/constants';
import type { AnswerVia, VocabularyWord, WordStatus } from '../types';
import type { WordPreview } from '../lib/wordApi';
import toast from 'react-hot-toast';

// The flash card owns the word — loading it, remembering which ones came
// before, recording what the learner did with it — and hands the rendering to
// one of two faces: `GuessView` while the word is hidden, `RevealedView` once
// it isn't. Everything those two need is passed to them, so neither can reach
// into the card's loading state and neither can show the other's material.

/** How many previously-seen words the history strip is restored with. */
const HISTORY_RESTORE_LIMIT = 12;

// 'unknown' = the search wasn't a real word; the card is replaced by suggestions.
// 'error' = the load itself failed (network, server, rate limit) — the
// LoadErrorDialog owns telling the learner why and offering a retry.
type CardPhase = 'loading' | 'introduce' | 'revealed' | 'unknown' | 'error';

/**
 * What to tell the user about a load that failed.
 *
 * Prefers the actual root cause over a canned line: the server's own message
 * (a missing API key, a 401 a signed-out visitor gets for a word the shared
 * cache doesn't have yet, or whatever else it rejected the request for) is
 * shown as-is so the dialog says what really went wrong instead of a generic
 * "failed to generate". The canned text is only for cases with no message of
 * their own — offline, or a client-side failure (e.g. a network error) whose
 * `Error#message` isn't something a learner can act on.
 */
function loadErrorMessage(err: unknown, offlineText: string, fallback: string): string {
  const msg = (err as Error).message || '';
  if (err instanceof ApiError && err.status === 401) {
    return msg || t('flashcard.signInToLookUp');
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return offlineText;
  return msg || fallback;
}

// Retry transient generation failures (network / rate-limit) a few times with
// a short backoff. Aborts, missing-key errors, needing an account, and words the
// server says aren't real won't succeed on retry, so bail on those immediately.
async function generateWithRetry(
  word: string,
  signal: AbortSignal,
  retries = 3,
): Promise<VocabularyWord> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await generateWordData(word, signal);
    } catch (err) {
      lastErr = err;
      if ((err as Error).name === 'AbortError') throw err;
      if (err instanceof UnknownWordError) throw err;
      if ((err as Error).message?.includes('API key')) throw err;
      if (err instanceof ApiError && err.status === 401) throw err;
      // Offline won't recover inside a 1.8s backoff — fail now and let the
      // caller say so, rather than spinning through three doomed attempts.
      if (typeof navigator !== 'undefined' && navigator.onLine === false) throw err;
      if (attempt < retries) await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
  throw lastErr;
}

export function FlashCard() {
  const { user, loading: authLoading } = useAuth();
  const store = useVocabularyStore();
  const recorder = useLearnRecorder();
  const [searchParams, setSearchParams] = useSearchParams();

  const [phase, setPhase] = useState<CardPhase>('loading');
  const [wordData, setWordData] = useState<VocabularyWord | null>(null);
  // A searched word's finished fields while the rest is still being written.
  const [preview, setPreview] = useState<WordPreview | null>(null);
  // The rejected search behind the 'unknown' phase, with what it likely meant.
  const [unknown, setUnknown] = useState<{ word: string; suggestions: string[] } | null>(null);
  // The failure behind the 'error' phase: what to tell the learner, and how to
  // try the same load again.
  const [loadError, setLoadError] = useState<{ message: string; retry: () => void } | null>(null);
  // Definitions default to the short one-liner (when cached); the toggle to
  // the full definition is remembered across sessions.
  const [fullDef, setFullDef] = useState(() => {
    try { return localStorage.getItem(FULL_DEF_KEY) === '1'; } catch { return false; }
  });
  const toggleFullDef = () => setFullDef((v) => {
    const next = !v;
    try { localStorage.setItem(FULL_DEF_KEY, next ? '1' : '0'); } catch { /* private mode */ }
    return next;
  });
  // The short one-liner when preferred and available, else the full definition.
  const definitionText = (wd: VocabularyWord) =>
    !fullDef && wd.shortDefinition ? wd.shortDefinition : wd.definition;
  const [isGenerating, setIsGenerating] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const { isPro } = useIsPro();
  // Drawn in the background — the card never waits for it (see useWordDoodle).
  const doodle = useWordDoodle(wordData, isPro);
  const speech = useCardSpeech(wordData);
  // Pulled out on its own: `stop` is stable, so the loaders below can depend on
  // it without being rebuilt every time the speaking indicator flips.
  const { stop: stopSpeech } = speech;

  const { game, setGame } = useGuessGame();
  const breakStreak = useGameScore((s) => s.breakStreak);
  // Whether the word was revealed by giving up (vs. actually solving it).
  // When given up, "Know it" makes no sense — just offer Next.
  const [gaveUp, setGaveUp] = useState(false);
  // Whether the current word was solved in the guess game (already recorded as a
  // review, so we don't also show a redundant "Know it" button).
  const [solved, setSolved] = useState(false);
  // Wrong attempts made during the current round (typed guesses, wrong letters,
  // wrong picks — reported by GuessGame). The games differ in difficulty, so
  // mistakes are tallied here and recorded when the word is revealed.
  const roundMistakesRef = useRef(0);

  // History. Seeded from the words you've actually seen most recently rather
  // than starting empty every reload — the strip used to lose everything on
  // refresh, which made it look like it wasn't persisting anything.
  // `useState(fn)` so the lookup runs once, before the first word is pushed.
  const [restoredHistory] = useState(() => recentCachedWords(HISTORY_RESTORE_LIMIT));
  const wordHistoryRef = useRef<VocabularyWord[]>(restoredHistory);
  const historyIndexRef = useRef(restoredHistory.length - 1);
  const [wordHistory, setWordHistory] = useState<VocabularyWord[]>(restoredHistory);
  const [historyIndex, setHistoryIndex] = useState(restoredHistory.length - 1);

  // First visit: nothing chosen, nothing studied, and not here for a specific
  // word — show the start card instead of dropping them into a default
  // collection they don't know they can change. Progress arriving from the
  // server (a returning user on a new device) hides it on its own.
  const [skipStart, setSkipStart] = useState(() =>
    hasChosenCollection()
    || restoredHistory.length > 0
    || searchParams.has('w')
    || searchParams.has('word'));
  const needsStart = !skipStart && Object.keys(store.progress).length === 0;
  const setActiveCollection = useCollections((s) => s.setActive);
  const handleStartPick = (id: string, name: string) => {
    setActiveCollection(id);
    clearPrefetchQueue();
    toast.success(t('flashcard.start.studying', { name }));
    setSkipStart(true); // the first-word effect below now runs
  };

  // Which list the strip is browsing. "Recent" is the session walk above;
  // anything else is a live slice of progress (see useProgressQuery) — Prev/
  // Next then step through that instead, capped at the loaded page rather
  // than an endless "load the next new word" like Recent's does.
  const [historyFilter, setHistoryFilter] = useState<Filter>('recent');
  const [filterIndex, setFilterIndex] = useState(0);
  const filterChecked = useMemo(
    () => new Set<Filter>(historyFilter === 'recent' ? [] : [historyFilter]),
    [historyFilter],
  );
  const filterQuery = useProgressQuery(filterChecked);
  const bucketRows = historyFilter === 'recent' ? [] : filterQuery.rows;

  const pushWord = useCallback((data: VocabularyWord) => {
    // Drop any forward entries when a new word is pushed mid-history
    const base = wordHistoryRef.current.slice(0, historyIndexRef.current + 1);
    // Restored history typically ends on the word that's about to load, and an
    // adjacent duplicate is never useful in a back/forward strip.
    if (base[base.length - 1]?.word === data.word) base.pop();
    const newHistory = [...base, data];
    const newIndex = newHistory.length - 1;
    wordHistoryRef.current = newHistory;
    historyIndexRef.current = newIndex;
    setWordHistory(newHistory);
    setHistoryIndex(newIndex);
  }, []);

  const loadNextWord = useCallback(async (excludeWord?: string) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    stopSpeech();
    setPhase('loading');
    setGaveUp(false);
    setSolved(false);
    roundMistakesRef.current = 0;
    setWordData(null);
    setPreview(null);
    setUnknown(null);
    setLoadError(null);

    const known = store.knownWords();
    const skipped = store.skippedWords();

    const queued = dequeue();
    if (queued && queued.word !== excludeWord) {
      pushWord(queued.data);
      setWordData(queued.data);
      setPhase('introduce');
      store.recordView(queued.word, user?.id);
      fillPrefetchQueue(known, skipped, queued.word);
      return;
    }

    const exclude = new Set(getPrefetchedWords());
    if (excludeWord) exclude.add(excludeWord);
    setIsGenerating(true);

    // Both awaits below share this try/catch/finally — pickNextWords used to
    // sit outside it, so a failure there (or, on mobile, a supabase auth call
    // it depends on hanging with no timeout of its own) left isGenerating
    // stuck true and the phase stuck on 'loading' forever, with no error shown
    // and no way to recover short of a reload.
    try {
      // Server-side pick (authoritative cross-device progress), local fallback.
      const [next] = await pickNextWords(exclude);
      if (ctrl.signal.aborted) return; // superseded by a newer load
      if (!next) {
        toast.error(t('flashcard.noWordsInCollection'));
        return;
      }
      const { word } = next;

      const data = await generateWithRetry(word, ctrl.signal);
      if (ctrl.signal.aborted) return; // superseded by a newer load
      pushWord(data);
      setWordData(data);
      setPhase('introduce');
      store.recordView(word, user?.id);
      fillPrefetchQueue(known, skipped, word);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      // A word from the list shouldn't be rejected, but if the model gets one
      // wrong, show the suggestions page rather than stranding on the spinner.
      if (err instanceof UnknownWordError) {
        if (ctrl.signal.aborted) return;
        setUnknown({ word: err.word, suggestions: err.suggestions });
        setPhase('unknown');
        return;
      }
      if (ctrl.signal.aborted) return; // superseded by a newer load
      setLoadError({
        message: loadErrorMessage(
          err,
          t('flashcard.offlineOpenedOnly'),
          t('flashcard.generateFailed'),
        ),
        retry: () => { loadNextWord(excludeWord); },
      });
      setPhase('error');
    } finally {
      setIsGenerating(false);
    }
  }, [store, pushWord, user?.id, stopSpeech]);

  // `reveal: false` opens the word in guess mode (the `?w=` encoded link);
  // everything else — a header search, a `?word=` link — shows it outright.
  // `fromSearch`: the word was typed into a search, so it's keyed by the real
  // word it turned out to be (keyBySearchResult) rather than by what was typed.
  const loadSpecificWord = useCallback(async (word: string, reveal = true, fromSearch = false) => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    stopSpeech();
    setPhase('loading');
    setGaveUp(false);
    setSolved(false);
    roundMistakesRef.current = 0;
    setWordData(null);
    setPreview(null);
    setUnknown(null);
    setLoadError(null);
    setIsGenerating(true);
    try {
      // Only a word shown outright: a preview would give a guess away.
      const onPreview = reveal ? (p: WordPreview) => { if (p.definition) setPreview(p); } : undefined;
      const loaded = await generateWordData(word, ctrl.signal, onPreview);
      const data = fromSearch ? keyBySearchResult(loaded) : loaded;
      // A newer load superseded this one while we awaited (e.g. the StrictMode
      // dev remount) — its result is already on screen, don't push a duplicate.
      if (ctrl.signal.aborted) return;
      pushWord(data);
      setWordData(data);
      setPhase(reveal ? 'revealed' : 'introduce');
      store.recordView(data.word, user?.id);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      // Not a real word — offer what they probably meant instead of a dead end.
      // A locally-cached verdict throws without ever hitting the network, so
      // there's no AbortError to catch above: check for a superseding load here.
      if (err instanceof UnknownWordError) {
        if (ctrl.signal.aborted) return;
        setUnknown({ word: err.word, suggestions: err.suggestions });
        setPhase('unknown');
        return;
      }
      if (ctrl.signal.aborted) return; // superseded by a newer load
      setLoadError({
        message: loadErrorMessage(
          err,
          t('flashcard.offlineNotDownloaded', { word }),
          t('flashcard.couldNotFind', { word }),
        ),
        retry: () => { loadSpecificWord(word, reveal); },
      });
      setPhase('error');
    } finally {
      setIsGenerating(false);
      if (!ctrl.signal.aborted) setPreview(null);
    }
  }, [pushWord, store, user?.id, stopSpeech]);

  // Kick off the first word only once auth has resolved. AI calls are proxied
  // through the server and require the user's session token, so we wait for the
  // session to load before generating (avoids a spurious "please sign in").
  const didInit = useRef(false);
  useEffect(() => {
    if (authLoading || needsStart || didInit.current) return;
    didInit.current = true;
    // Two link shapes, two modes: `?w=<base64>` hides the answer and opens the
    // guess game, `?word=<plaintext>` names the word so it opens revealed.
    const encoded = searchParams.get('w');
    const known = store.knownWords();
    const skipped = store.skippedWords();
    fillPrefetchQueue(known, skipped);
    // `?word=` is the URL-word effect below's to load, here or later.
    if (!encoded && searchParams.has('word')) return;
    if (encoded) {
      loadSpecificWord(decodeWord(encoded), false);
    } else {
      loadNextWord();
    }
    // StrictMode (dev) unmount/remount: the unmount cleanup below aborts the
    // load this effect kicked off; reset the guard so the remount's run loads
    // again instead of leaving the card stuck on the spinner.
    return () => { didInit.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, needsStart]);

  // `?word=` is the word on this card. Searches and links just navigate to it,
  // whether this page is already open or not, and Back walks to the last one.
  // The URL is the only handoff: a side-channel store used to race the
  // first-word load and open the wrong card. Typed text is keyed by the real
  // word it turns out to be (fromSearch), and the sync effect below then
  // rewrites the URL to that word — which matches the card, so it's a no-op.
  const urlWord = searchParams.get('word');
  useEffect(() => {
    // Already on the card (the URL caught up with it) — unless it's still
    // being guessed, when searching it means "just show me".
    if (authLoading || !urlWord || (urlWord === wordData?.word && phase === 'revealed')) return;
    // A search from the start card skips it — and the first-word load, which
    // would otherwise supersede the searched word once the card goes away.
    didInit.current = true;
    setSkipStart(true);
    loadSpecificWord(urlWord, true, true);
    // Only a new URL word (or auth resolving) loads — not the card catching up
    // with the URL, and not loadSpecificWord, which changes with every
    // progress write (it closes over the whole store).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlWord, authLoading]);

  // Abort any in-flight work on unmount.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  // Keep the URL in step with the mode: while the word is still hidden it's
  // `?w=<base64>` (sharing the link doesn't spoil the guess); once it's on
  // screen the link becomes `?word=<the word>`, which reopens it revealed.
  // Runs on a card change only. setSearchParams changes with every URL, so
  // with it as a dep a search's new `?word=` re-ran this with the old card
  // still in state, wrote the old word back, and the URL-word effect reloaded
  // that instead of the one searched.
  const setSearchParamsRef = useRef(setSearchParams);
  setSearchParamsRef.current = setSearchParams;
  useEffect(() => {
    if (!wordData) return;
    if (phase === 'introduce') {
      setSearchParamsRef.current({ w: encodeWord(wordData.word) }, { replace: true });
    } else if (phase === 'revealed') {
      setSearchParamsRef.current({ word: wordData.word }, { replace: true });
    }
  }, [wordData, phase]);

  // `via` is the guess game that ended in giving up; the Reveal button (no
  // game finished) falls back to the generic flash-card tag.
  const handleReveal = (via: AnswerVia = 'flashcard') => {
    if (phase !== 'introduce' || !wordData) return;
    breakStreak(); // gave up without guessing
    // Giving up counts as a lapse; the round's wrong attempts are recorded too.
    recorder.gaveUp(wordData.word, roundMistakesRef.current, via);
    setGaveUp(true);
    setPhase('revealed');
  };

  const handleSolved = (playedGame: AnswerVia) => {
    if (!wordData) return;
    setGaveUp(false);
    setSolved(true);
    // Solving the guess counts as a successful review (schedules the word);
    // wrong attempts made along the way are recorded with it. The team score
    // behind the badge on the revealed card is brought up to date now too.
    recorder.solved(wordData.word, roundMistakesRef.current, playedGame);
    setPhase('revealed');
  };

  // What a word's status was before "Never show" — so pressing it again on the
  // same card puts back exactly what was there, not a blank slate.
  const beforeDismissRef = useRef<{ word: string; status: WordStatus | undefined } | null>(null);

  // "Never show" is a toggle on the card: it takes the word out of rotation
  // (restorable from History, or by pressing it again) and stays on the word —
  // moving on is Next's job.
  const handleSkip = () => {
    if (!wordData) return;
    const word = wordData.word;
    const label = wordData.headword || word;
    if (store.progress[word]?.status === 'dismissed') {
      const before = beforeDismissRef.current?.word === word ? beforeDismissRef.current.status : undefined;
      store.undismissWord(word, before, user?.id);
      beforeDismissRef.current = null;
      toast(t('history.willShowAgain', { word: label }), { icon: '👀' });
      return;
    }
    if (phase === 'introduce') breakStreak(); // skipped without guessing
    beforeDismissRef.current = { word, status: store.progress[word]?.status };
    store.markWord(word, 'dismissed', user?.id, roundMistakesRef.current);
    toast(t('flashcard.wontShowAgain', { word: label }), { icon: '🙈' });
  };

  const handleBookmark = () => {
    if (!wordData) return;
    const saved = store.isBookmarked(wordData.word);
    store.setBookmarked(wordData.word, !saved, user?.id);
    toast.success(t(saved ? 'flashcard.removedFromBookmarks' : 'flashcard.savedToBookmarks'));
  };

  const handleKnow = () => {
    if (!wordData) return;
    recorder.solved(wordData.word, 0, 'flashcard');
    toast.success(t('flashcard.greatMovingOn'));
    loadNextWord(wordData.word);
  };

  const navigateToHistory = useCallback((index: number) => {
    if (index === historyIndexRef.current) return;
    const data = wordHistoryRef.current[index];
    if (!data) return;
    abortRef.current?.abort();
    stopSpeech();
    historyIndexRef.current = index;
    setHistoryIndex(index);
    setWordData(data);
    setGaveUp(false);
    setSolved(true); // past words are already resolved — no "Know it" prompt
    roundMistakesRef.current = 0;
    setPhase('revealed');
  }, [stopSpeech]);

  const handlePrev = useCallback(() => {
    navigateToHistory(historyIndexRef.current - 1);
  }, [navigateToHistory]);

  const handleNext = useCallback(async () => {
    if (historyIndexRef.current < wordHistoryRef.current.length - 1) {
      navigateToHistory(historyIndexRef.current + 1);
    } else {
      const currentWord = wordHistoryRef.current[historyIndexRef.current]?.word;
      await loadNextWord(currentWord);
    }
  }, [navigateToHistory, loadNextWord]);

  // Switching the strip's filter: back to Recent restores whatever word was
  // showing there (bypassing navigateToHistory's same-index guard, since the
  // index itself didn't move); into any other filter resets to its first word,
  // loaded once the list below actually has one.
  // Only on a real switch, never on mount: run then, it aborted the first
  // load (a `?word=` link or search) and put the restored strip's last word
  // on the card instead — which the URL sync then wrote back as `?word=`.
  const prevFilterRef = useRef(historyFilter);
  useEffect(() => {
    if (prevFilterRef.current === historyFilter) return;
    prevFilterRef.current = historyFilter;
    if (historyFilter !== 'recent') { setFilterIndex(0); return; }
    const data = wordHistoryRef.current[historyIndexRef.current];
    if (!data) return;
    abortRef.current?.abort();
    stopSpeech();
    setWordData(data);
    setGaveUp(false);
    setSolved(true);
    roundMistakesRef.current = 0;
    setPhase('revealed');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyFilter]);

  useEffect(() => {
    if (historyFilter === 'recent' || filterIndex !== 0) return;
    const word = bucketRows[0]?.word;
    if (word) loadSpecificWord(word);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyFilter, bucketRows[0]?.word]);

  const handleFilterPick = useCallback((i: number) => {
    const word = bucketRows[i]?.word;
    if (!word) return;
    setFilterIndex(i);
    loadSpecificWord(word);
  }, [bucketRows, loadSpecificWord]);

  const handleFilterPrev = useCallback(() => {
    const word = bucketRows[filterIndex - 1]?.word;
    if (!word) return;
    setFilterIndex(filterIndex - 1);
    loadSpecificWord(word);
  }, [filterIndex, bucketRows, loadSpecificWord]);

  const handleFilterNext = useCallback(() => {
    const word = bucketRows[filterIndex + 1]?.word;
    if (!word) return;
    setFilterIndex(filterIndex + 1);
    loadSpecificWord(word);
  }, [filterIndex, bucketRows, loadSpecificWord]);

  // The collection currently being studied — shown on the history header.
  const activeCollectionId = useCollections((s) => s.activeId);
  // A collection arriving from the server (signed in on another device) is a
  // choice already made — the start card has nothing to ask.
  const startActiveId = useRef(activeCollectionId);
  useEffect(() => {
    if (activeCollectionId !== startActiveId.current) setSkipStart(true);
  }, [activeCollectionId]);
  const myCollections = useCollections((s) => s.mine);
  const sharedCollections = useCollections((s) => s.shared);
  const collectionName =
    myCollections.find((c) => c.id === activeCollectionId)?.name
    ?? sharedCollections[activeCollectionId]?.name
    ?? getCollection(activeCollectionId).name;

  const onRecent = historyFilter === 'recent';

  return (
    <div className="max-w-page mx-auto px-3 sm:px-4 pt-2 sm:pt-4 pb-4 sm:pb-8">
      <HistoryStrip
        words={onRecent ? wordHistory.map((w) => w.headword || w.word) : bucketRows.map((r) => r.word)}
        index={onRecent ? historyIndex : filterIndex}
        collectionName={collectionName}
        filter={historyFilter}
        onFilterChange={setHistoryFilter}
        maskCurrent={onRecent && phase === 'introduce'}
        loading={!onRecent && filterQuery.initialLoading}
        disablePrev={onRecent ? historyIndex <= 0 || isGenerating : filterIndex <= 0 || isGenerating || filterQuery.initialLoading}
        disableNext={onRecent ? isGenerating : filterIndex >= bucketRows.length - 1 || isGenerating || filterQuery.initialLoading}
        onPick={onRecent ? navigateToHistory : handleFilterPick}
        onPrev={onRecent ? handlePrev : handleFilterPrev}
        onNext={onRecent ? handleNext : handleFilterNext}
      />

      {needsStart ? (
        <StartPicker onPick={handleStartPick} />
      ) : phase === 'loading' && preview ? (
        <PreviewView preview={preview} />
      ) : phase === 'loading' ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
          <div className="w-12 h-12 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
          {isGenerating && (
            <p className="text-sm text-text-muted animate-fade-in"><FormattedMessage id="flashcard.generating" /></p>
          )}
        </div>
      ) : phase === 'unknown' && unknown ? (
        <SimilarWords
          word={unknown.word}
          suggestions={unknown.suggestions}
          onPick={(w) => loadSpecificWord(w)}
        />
      ) : phase === 'error' ? (
        // The dialog carries the actual message and the retry action; this is
        // just what's left on the page if it gets dismissed instead.
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-text-muted">
          <Icon icon="lucide:cloud-off" className="text-3xl" />
          <p className="text-sm"><FormattedMessage id="flashcard.couldNotLoadWord" /></p>
          {loadError && (
            <button
              onClick={loadError.retry}
              className="text-sm font-bold text-accent-cyan hover:brightness-110"
            >
              <FormattedMessage id="flashcard.tryAgain" />
            </button>
          )}
        </div>
      ) : !wordData ? null : phase === 'introduce' ? (
        <GuessView
          wordData={wordData}
          definition={definitionText(wordData)}
          fullDef={fullDef}
          onToggleFullDef={toggleFullDef}
          speech={speech}
          game={game}
          onGameChange={setGame}
          onSolved={handleSolved}
          onMistake={() => { roundMistakesRef.current += 1; }}
          onReveal={handleReveal}
        />
      ) : (
        // Keyed by word: stepping through history swaps `wordData` while this
        // view stays mounted (revealed → revealed), so without a key React
        // reconciles the right column in place and its cards — idioms, notes —
        // carry the previous word's content over. A fresh subtree per word.
        <RevealedView
          key={wordData.word}
          wordData={wordData}
          doodle={doodle}
          fullDef={fullDef}
          onToggleFullDef={toggleFullDef}
          speech={speech}
          progress={store.progress[wordData.word]}
          isBookmarked={store.isBookmarked(wordData.word)}
          showKnowIt={!gaveUp && !solved}
          busy={isGenerating}
          onNext={handleNext}
          onBookmark={handleBookmark}
          onKnow={handleKnow}
          onSkip={handleSkip}
        />
      )}

      {loadError && (
        <LoadErrorDialog
          message={loadError.message}
          onRetry={loadError.retry}
          onDismiss={() => setLoadError(null)}
        />
      )}
    </div>
  );
}
