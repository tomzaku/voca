import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useIsPro } from '../hooks/useProStatus';
import { useCollections } from '../hooks/useCollections';
import { useVocabularyStore } from '../hooks/useVocabulary';
import { getCollection, isCollectionId } from '../lib/collections';
import { nextDueAt } from '../lib/spacedRepetition';
import {
  collectionReviewWords, isRecap, RECAP_LABEL, recapHref, RECAPS, recapSitting, recapWords, REVIEW_LISTS, reviewLists,
  type Recap, type ReviewListId,
} from '../lib/reviewLists';
import { relativeFromNow } from '../lib/relativeTime';
import { safeLocalStorage } from '../lib/safeStorage';
import { makeQuizConfig, MIN_QUIZ_WORDS, QUESTION_TYPES } from '../lib/quizConfig';
import { playWin } from '../lib/sfx';
import { proToast } from '../lib/proToast';
import { QuizRunner } from './QuizRunner';
import { MAX_STORY_WORDS, ParagraphGame } from './ParagraphGame';
import { MAX_SPEAKING_WORDS, SpeakingPractice } from './SpeakingPractice';
import { ReviewSitting, type SittingResult } from './ReviewSitting';
import { WordMindMap } from './WordMindMap';
import { WordsRecap } from './WordsRecap';

type Game = 'quiz' | 'story' | 'speaking';

/** Each game takes the first `max` words of the set. Mind Map isn't here on
 *  purpose: it never asks anything, so nothing is recalled. It's in the recap,
 *  which is for looking back. */
const GAMES: { game: Game; labelId: string; icon: string; color: string; min: number; max: number; pro?: boolean }[] = [
  { game: 'quiz', labelId: 'review.tileQuiz', icon: 'lucide:zap', color: 'text-accent-cyan', min: MIN_QUIZ_WORDS, max: Infinity },
  { game: 'story', labelId: 'review.tileStoryGaps', icon: 'lucide:book-open', color: 'text-accent-green', min: 2, max: MAX_STORY_WORDS, pro: true },
  { game: 'speaking', labelId: 'review.tileSpeaking', icon: 'lucide:mic', color: 'text-accent-orange', min: 3, max: MAX_SPEAKING_WORDS, pro: true },
];

const SIZES = [5, 10, 20, 30];
/** Today's words are reviewed all together, up to this many. */
const MAX_TODAY = 30;
const SIZE_KEY = 'voca-review-size';

const LIST_META: Record<ReviewListId, { labelId: string; dot: string }> = {
  due: { labelId: 'review.statDueNow', dot: 'bg-accent-cyan' },
  struggling: { labelId: 'bucket.struggling', dot: 'bg-accent-red' },
  saved: { labelId: 'common.filterSaved', dot: 'bg-accent-orange' },
  recent: { labelId: 'common.filterRecent', dot: 'bg-text-muted' },
  mastered: { labelId: 'bucket.mastered', dot: 'bg-accent-green' },
};

interface List {
  id: string;
  name: string;
  dot: string;
  words: string[];
  collection?: boolean;
}

/** What's on screen. A sitting and a game each hold the words they opened
 *  with, so answering one (which changes what's due) can't reshuffle them. */
type View =
  | { at: 'home' }
  | { at: 'sitting'; words: string[] }
  | { at: 'done'; results: SittingResult[] }
  | { at: 'map'; words: string[] }
  | { at: 'game'; game: Game; words: string[]; from: View };

/** Every list with words in it, plus Due now, which is worth seeing empty. */
function useReviewLists(): List[] {
  const intl = useIntl();
  const progress = useVocabularyStore((s) => s.progress);
  const { activeId, mine, shared, joinedIds } = useCollections();
  return useMemo(() => {
    const built = reviewLists(progress);
    const own: List[] = REVIEW_LISTS.map((id) => ({
      id, name: intl.formatMessage({ id: LIST_META[id].labelId }), dot: LIST_META[id].dot, words: built[id],
    }));
    const collections = new Map<string, { name: string; words: string[] }>();
    if (isCollectionId(activeId)) {
      const c = getCollection(activeId);
      collections.set(activeId, { name: c.name, words: c.words.map((w) => w.word) });
    }
    for (const c of [...mine, ...joinedIds.flatMap((id) => shared[id] ?? [])]) collections.set(c.id, c);
    for (const [id, c] of collections) {
      own.push({ id, name: c.name, dot: 'bg-accent-purple', words: collectionReviewWords(c.words, progress), collection: true });
    }
    return own.filter((l) => l.id === 'due' || l.words.length > 0);
  }, [intl, progress, activeId, mine, shared, joinedIds]);
}

/**
 * Review — a set of words to recall, from the ones about to be forgotten or
 * from any other list. The page picks the set, so there's one obvious thing to
 * press. The games play with that same set, or with the words just forgotten
 * once a sitting ends.
 *
 * `?recap=today|week` opens on the words answered lately instead (WordsRecap).
 */
export function ReviewPage() {
  const [params] = useSearchParams();
  const param = params.get('recap');
  const recap = isRecap(param) ? param : null;
  // Keyed, so the goal card's link leaves a sitting that's on screen: the goal
  // is often met part way through one.
  return <Review key={recap ?? 'lists'} recap={recap} />;
}

function Review({ recap }: { recap: Recap | null }) {
  const intl = useIntl();
  const progress = useVocabularyStore((s) => s.progress);
  const lists = useReviewLists();
  const [view, setView] = useState<View>({ at: 'home' });
  const [listId, setListId] = useState('due');
  /** Words swapped out of the set by hand. */
  const [swapped, setSwapped] = useState<string[]>([]);
  /** Words reviewed since the page opened: other lists don't move a word on
   *  when it's answered, the way the due list does, so they'd repeat. */
  const [seen, setSeen] = useState<string[]>([]);
  const [size, setSize] = useState(() => {
    const saved = Number(safeLocalStorage.getItem(SIZE_KEY));
    return SIZES.includes(saved) ? saved : 10;
  });

  const list = lists.find((l) => l.id === listId) ?? lists[0];
  const set = useMemo(() => {
    const without = (words: string[], out: string[]) => {
      const left = words.filter((w) => !out.includes(w));
      return left.length ? left : words; // been through them all: start over
    };
    const fresh = list.id === 'due' ? list.words : without(list.words, seen);
    return without(fresh, swapped).slice(0, size);
  }, [list, seen, swapped, size]);

  const recent = useMemo(() => (recap ? recapWords(progress, recap) : []), [recap, progress]);
  // Unlike a list, a recap ends: once through its words there's no next set.
  const recapSet = useMemo(
    () => recapSitting(recent).filter((w) => !seen.includes(w)).slice(0, recap === 'today' ? MAX_TODAY : size),
    [recent, recap, seen, size],
  );

  const chooseSize = (n: number) => {
    setSize(n);
    safeLocalStorage.setItem(SIZE_KEY, String(n));
  };
  const chooseList = (id: string) => { setListId(id); setSwapped([]); };
  const home = () => setView({ at: 'home' });
  const next = recap ? recapSet : set;
  const start = (words: string[]) => setView({ at: 'sitting', words });

  if (view.at === 'game') return <PlayGame game={view.game} words={view.words} onBack={() => setView(view.from)} />;

  if (view.at === 'map') return <WordMindMap words={view.words} onBack={home} />;

  if (view.at === 'sitting') {
    return (
      <ReviewSitting
        words={view.words}
        onQuit={home}
        onDone={(results) => {
          // Empty when every word failed to load: nothing to sum up.
          if (!results.length) { home(); return; }
          playWin();
          setSeen((prev) => [...prev, ...results.map((r) => r.word)]);
          setView({ at: 'done', results });
        }}
      />
    );
  }

  const openGame = (game: Game, words: string[]) => setView({ at: 'game', game, words, from: view });

  if (view.at === 'done') {
    const missed = view.results.filter((r) => !r.kept);
    const again = missed.length >= 3 ? missed : view.results;
    return (
      <div className="max-w-xl mx-auto px-4 py-8">
        <Done results={view.results} next={next.length} onNext={() => start(next)} onFinish={home} />
        <Games
          title={again === missed
            ? intl.formatMessage({ id: 'review.practiseMissed' }, { count: missed.length })
            : intl.formatMessage({ id: 'review.practise' })}
          words={again.map((r) => r.word)}
          onOpen={openGame}
        />
      </div>
    );
  }

  if (recap) {
    // Asked for again after going through them all: start over.
    const again = recapSet.length ? recapSet : recapSitting(recent).slice(0, recap === 'today' ? MAX_TODAY : size);
    return (
      <WordsRecap
        recap={recap}
        words={recent}
        sitting={again.length}
        onReview={() => start(again)}
        onMindMap={() => setView({ at: 'map', words: recent.map((p) => p.word) })}
      />
    );
  }

  const nothingYet = lists.every((l) => l.words.length === 0);

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="mb-5 font-title font-black text-2xl text-text-primary"><FormattedMessage id="review.title" /></h1>

      {nothingYet ? (
        <Empty />
      ) : set.length === 0 ? (
        <>
          <ListPicker lists={lists} current={list} onPick={chooseList} />
          <CaughtUp />
          <RecapLinks />
          <OtherLists lists={lists} onPick={chooseList} />
        </>
      ) : (
        <>
          <section className="rounded-2xl border-2 border-border bg-bg-card p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
              <ListPicker lists={lists} current={list} onPick={chooseList} />
              <SizePicker size={size} onChange={chooseSize} />
            </div>
            <ul className="mt-5 flex flex-wrap gap-2">
              {set.map((w) => (
                <li key={w}>
                  <button
                    type="button"
                    onClick={() => setSwapped((prev) => [...prev, w])}
                    disabled={set.length === list.words.length}
                    aria-label={intl.formatMessage({ id: 'review.swap' }, { word: w })}
                    title={intl.formatMessage({ id: 'review.swap' }, { word: w })}
                    className="group flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-tertiary text-sm font-bold text-text-secondary enabled:hover:text-text-primary"
                  >
                    {w}
                    <Icon icon="lucide:x" className="text-xs text-text-muted group-disabled:hidden" />
                  </button>
                </li>
              ))}
            </ul>
            {/* Sticky so a set of 30 doesn't push it off a phone's screen. */}
            <button type="button" onClick={() => start(set)} className="btn-3d !sticky bottom-4 mt-6 w-full py-3.5 bg-accent-cyan text-bg-primary text-lg flex items-center justify-center gap-2">
              <FormattedMessage id="review.start" values={{ count: set.length }} />
              <Icon icon="lucide:arrow-right" />
            </button>
          </section>
          <Games title={intl.formatMessage({ id: 'review.playThese' })} words={set} onOpen={openGame} />
          <RecapLinks />
        </>
      )}
    </div>
  );
}

function PlayGame({ game, words, onBack }: { game: Game; words: string[]; onBack: () => void }) {
  const [round, setRound] = useState(0);
  // Untimed, answers shown as you go: this is for remembering, not for a score.
  const quiz = useMemo(() => makeQuizConfig(words, QUESTION_TYPES, 'each', 0), [words]);
  if (game === 'quiz') {
    return <QuizRunner key={round} config={quiz} recordProgress onExit={onBack} onReplay={() => setRound((n) => n + 1)} />;
  }
  if (game === 'story') return <ParagraphGame bookmarks={words} startNow onBack={onBack} />;
  return <SpeakingPractice words={words} startNow onBack={onBack} />;
}

/** Which list the set comes from: a menu under the button, or a sheet from the
 *  bottom on a phone. */
function ListPicker({ lists, current, onPick }: { lists: List[]; current: List; onPick: (id: string) => void }) {
  const intl = useIntl();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const pick = (id: string) => { onPick(id); setOpen(false); };
  const row = (l: List) => <ListRow key={l.id} list={l} active={l.id === current.id} onPick={pick} />;
  const collections = lists.filter((l) => l.collection);

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full sm:w-auto max-w-full h-12 px-3.5 rounded-xl bg-bg-tertiary flex items-center gap-2.5 font-display font-extrabold text-text-primary"
      >
        <span className={`w-2.5 h-2.5 shrink-0 rounded-full ${current.dot}`} />
        <span className="truncate">{current.name}</span>
        <span className="font-bold tabular-nums text-text-muted">{intl.formatNumber(current.words.length)}</span>
        <Icon icon="lucide:chevron-down" className="ml-auto shrink-0 text-text-muted" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 sm:bg-transparent" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-label={intl.formatMessage({ id: 'review.pickList' })}
            className="fixed inset-x-0 bottom-0 z-50 max-h-[80vh] overflow-y-auto p-3 pb-6 rounded-t-3xl bg-bg-card border-2 border-border shadow-xl animate-sheet-up sm:absolute sm:inset-x-auto sm:bottom-auto sm:left-0 sm:top-full sm:mt-2 sm:w-80 sm:max-h-96 sm:p-2 sm:rounded-2xl sm:animate-fade-in"
          >
            {lists.filter((l) => !l.collection).map(row)}
            {collections.length > 0 && (
              <h2 className="px-3.5 pt-3 pb-1 text-xs font-bold text-text-muted"><FormattedMessage id="review.collections" /></h2>
            )}
            {collections.map(row)}
          </div>
        </>
      )}
    </div>
  );
}

function ListRow({ list, active, onPick }: { list: List; active: boolean; onPick: (id: string) => void }) {
  const intl = useIntl();
  return (
    <button
      type="button"
      onClick={() => onPick(list.id)}
      aria-pressed={active}
      className={`w-full min-h-11 px-3.5 py-2 rounded-xl flex items-center gap-3 text-left font-display font-extrabold text-text-primary transition-colors ${
        active ? 'bg-bg-tertiary' : 'hover:bg-bg-hover'
      }`}
    >
      <span className={`w-2.5 h-2.5 shrink-0 rounded-full ${list.dot}`} />
      <span className="flex-1 min-w-0 truncate">{list.name}</span>
      <span className="font-bold tabular-nums text-text-muted">{intl.formatNumber(list.words.length)}</span>
    </button>
  );
}

/** With nothing due, the lists most worth going over instead. */
function OtherLists({ lists, onPick }: { lists: List[]; onPick: (id: string) => void }) {
  const others = lists.filter((l) => l.words.length > 0 && !l.collection).slice(0, 3);
  if (!others.length) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-sm font-bold text-text-muted"><FormattedMessage id="review.otherLists" /></h2>
      <div className="flex flex-col gap-2">
        {others.map((l) => <ListRow key={l.id} list={l} active onPick={onPick} />)}
      </div>
    </section>
  );
}

function SizePicker({ size, onChange }: { size: number; onChange: (n: number) => void }) {
  const intl = useIntl();
  return (
    <div role="radiogroup" aria-label={intl.formatMessage({ id: 'review.size' })} className="grid grid-cols-4 p-1 rounded-xl bg-bg-tertiary shrink-0">
      {SIZES.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={n === size}
          onClick={() => onChange(n)}
          className={`min-w-11 h-10 px-3 rounded-lg text-sm font-extrabold tabular-nums transition-colors ${
            n === size ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

/** The way into each recap that has words in it. */
function RecapLinks() {
  const intl = useIntl();
  const progress = useVocabularyStore((s) => s.progress);
  const recaps = useMemo(
    () => RECAPS.map((id) => ({ id, count: recapWords(progress, id).length })).filter((r) => r.count > 0),
    [progress],
  );
  if (!recaps.length) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-sm font-bold text-text-muted"><FormattedMessage id="review.recapTitle" /></h2>
      <div className="grid grid-cols-2 gap-3">
        {recaps.map(({ id, count }) => (
          <Link
            key={id}
            to={recapHref(id)}
            className="min-h-14 px-4 py-3 rounded-2xl border-2 border-border bg-bg-card hover:border-border-light flex items-center gap-2 transition-colors"
          >
            <span className="flex-1 min-w-0 font-display font-extrabold text-text-primary"><FormattedMessage id={RECAP_LABEL[id]} /></span>
            <span className="font-bold tabular-nums text-text-muted">{intl.formatNumber(count)}</span>
            <Icon icon="lucide:chevron-right" className="shrink-0 text-text-muted" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function CaughtUp() {
  const intl = useIntl();
  const next = useVocabularyStore((s) => nextDueAt(s.progress));
  return (
    <section className="mt-4 rounded-2xl border-2 border-border bg-bg-card p-8 text-center">
      <span className="inline-flex w-14 h-14 rounded-2xl items-center justify-center bg-accent-green/10 text-accent-green">
        <Icon icon="lucide:check" className="text-3xl" />
      </span>
      <h2 className="mt-3 text-xl font-display font-extrabold text-text-primary"><FormattedMessage id="review.caughtUp" /></h2>
      {next !== null && (
        <p className="mt-1 text-sm text-text-muted">
          <FormattedMessage id="review.nextDue" values={{ when: relativeFromNow(intl, next) }} />
        </p>
      )}
      <LearnLink />
    </section>
  );
}

function Empty() {
  return (
    <section className="rounded-2xl border-2 border-border bg-bg-card p-8 text-center">
      <h2 className="text-xl font-display font-extrabold text-text-primary"><FormattedMessage id="review.emptyTitle" /></h2>
      <p className="mt-1 text-sm text-text-muted"><FormattedMessage id="review.emptyBody" /></p>
      <LearnLink />
    </section>
  );
}

function LearnLink() {
  return (
    <Link to="/" className="btn-3d mt-6 inline-block px-6 py-3 bg-accent-cyan text-bg-primary">
      <FormattedMessage id="review.learnNew" />
    </Link>
  );
}

/** The end of a sitting: how it went, and the next set if there is one. */
function Done({ results, next, onNext, onFinish }: {
  results: SittingResult[];
  next: number;
  onNext: () => void;
  onFinish: () => void;
}) {
  const kept = results.filter((r) => r.kept).length;
  return (
    <section className="rounded-2xl border-2 border-border bg-bg-card p-5 sm:p-6">
      <h1 className="font-title font-black text-2xl text-text-primary text-center">
        <FormattedMessage id="review.doneTitle" values={{ kept, total: results.length }} />
      </h1>
      <ul className="mt-5 flex flex-wrap justify-center gap-2">
        {results.map((r) => (
          <li
            key={r.word}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold ${
              r.kept ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-orange/10 text-accent-orange'
            }`}
          >
            <Icon icon={r.kept ? 'lucide:check' : 'lucide:rotate-ccw'} />
            {r.word}
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={onFinish} className="btn-3d flex-1 py-3.5 bg-bg-tertiary text-text-secondary">
          <FormattedMessage id="review.finish" />
        </button>
        {next > 0 && (
          <button type="button" onClick={onNext} className="btn-3d flex-1 py-3.5 bg-accent-cyan text-bg-primary">
            <FormattedMessage id="review.another" values={{ count: next }} />
          </button>
        )}
      </div>
    </section>
  );
}

/** The three games, on as many of `words` as each can take. */
function Games({ title, words, onOpen }: { title: string; words: string[]; onOpen: (game: Game, words: string[]) => void }) {
  const intl = useIntl();
  const { isPro } = useIsPro();
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-sm font-bold text-text-muted">{title}</h2>
      <div className="grid grid-cols-3 gap-3">
        {GAMES.map(({ game, labelId, icon, color, min, max, pro }) => {
          const locked = !!pro && !isPro;
          const count = Math.min(words.length, max);
          return (
            <button
              key={game}
              type="button"
              disabled={count < min}
              onClick={() => {
                if (locked) {
                  proToast(intl.formatMessage({ id: 'review.proFeature' }, { feature: intl.formatMessage({ id: labelId }) }));
                  return;
                }
                onOpen(game, words.slice(0, count));
              }}
              className="flex flex-col items-center gap-1.5 px-1 py-4 rounded-2xl border-2 border-border bg-bg-card enabled:hover:border-border-light disabled:opacity-50 transition-colors"
            >
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center bg-bg-tertiary ${color}`}>
                <Icon icon={locked ? 'lucide:lock' : icon} className="text-xl" />
              </span>
              <span className="text-sm font-display font-extrabold text-text-primary text-center"><FormattedMessage id={labelId} /></span>
              <span className="text-xs font-bold text-text-muted"><FormattedMessage id="review.words" values={{ count }} /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
