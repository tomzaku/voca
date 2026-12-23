import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCollections } from '../../hooks/useCollections';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { getCollection } from '../../lib/collections';
import { wordBucket } from '../../lib/progress';
import { shuffle } from '../../lib/quizEngine';
import { DUEL_COUNTS, DUEL_DEFAULT, duelHalves, fillHalf, parseCount, parsePick, parseWords, type DuelPick } from '../../lib/wordDuel';
import type { MatchLink } from '../../lib/worldLive';
import { MatchShell } from './MatchWindow';
import { PixelButton, PixelLoader, type PixelIconName } from './pixel';
import { useWorld } from './world';

// Setting up a word game with another player (Word Duel, Word Caro), before
// the first question. The host picks how many words; each player picks where their half comes from — their struggling
// words or one of their collections — and a half that comes up short is made
// up from that player's other words. The invited player sends their words
// with Ready; the host starts once they're ready, and asks both halves.
//
// The messages: the guest says `duelHi` until the host's `duelSetup` (count
// and pick) arrives; the guest's `duelPick` carries its pick, Ready and words;
// the host's `duelGo` starts the game.

/** What the game is started with: the host's words and the guest's, each with its share. */
export type DuelPlan = { halves: { words: string[]; n: number }[] };

type Source = { kind: 'struggling' } | { kind: 'collection'; id: string };
type Pickable = { id: string; name: string; words: string[] };
const NONE: string[] = [];

/** The player's own words for a duel: their struggling ones, and the collections they could pick. */
function useOwnWords() {
  const progress = useVocabularyStore((s) => s.progress);
  const { activeId, mine, shared, joinedIds, getUserCollection } = useCollections();
  const struggling = useMemo(
    () => Object.values(progress).filter((p) => wordBucket(p) === 'difficult').map((p) => p.word),
    [progress],
  );
  const collections = useMemo(() => {
    const active = getUserCollection(activeId);
    const list: Pickable[] = [
      active ? { id: active.id, name: active.name, words: active.words } : (() => {
        const c = getCollection(activeId);
        return { id: c.id, name: c.name, words: c.words.map((w) => w.word) };
      })(),
      ...mine.map((c) => ({ id: c.id, name: c.name, words: c.words })),
      ...joinedIds.map((id) => shared[id]).filter((c) => !!c).map((c) => ({ id: c.id, name: c.name, words: c.words })),
    ];
    return list.filter((c, i) => c.words.length > 0 && list.findIndex((o) => o.id === c.id) === i);
  }, [activeId, mine, shared, joinedIds, getUserCollection]);
  return { struggling, collections };
}

/** A word game's setup in the game's own frame, then the game once the host starts it. */
export function WithWordSetup({ link, icon, title, counts, defaultCount, onClose, children }: {
  link: MatchLink;
  icon: PixelIconName;
  title: ReactNode;
  counts?: readonly number[];
  defaultCount?: number;
  onClose: () => void;
  children: (plan: DuelPlan) => ReactNode;
}) {
  const [plan, setPlan] = useState<DuelPlan | null>(null);
  // Leaving during the setup; once playing, the game's own match hears it.
  const [left, setLeft] = useState(false);
  useEffect(() => link.listen((d) => { if (d.kind === 'left') setLeft(true); }), [link]);
  const go = useCallback((p: DuelPlan) => setPlan(p), []);
  if (plan) return <>{children(plan)}</>;
  return (
    <MatchShell link={link} icon={icon} title={title} onClose={onClose} chat={!left}>
      <DuelSetup link={link} left={left} counts={counts} defaultCount={defaultCount} onGo={go} />
      {left && (
        <div className="text-center">
          <p className="text-[14px] text-[var(--px-muted)] mb-2"><FormattedMessage id="world.duelLeft" values={{ name: link.peer.name }} /></p>
          <PixelButton tone="jade" block onClick={onClose}><FormattedMessage id="world.duelDone" /></PixelButton>
        </div>
      )}
    </MatchShell>
  );
}

function DuelSetup({ link, left, counts = DUEL_COUNTS, defaultCount = DUEL_DEFAULT, onGo }: {
  link: MatchLink;
  left: boolean;
  counts?: readonly number[];
  defaultCount?: number;
  onGo: (plan: DuelPlan) => void;
}) {
  const intl = useIntl();
  const { wordPool } = useWorld();
  const { struggling, collections } = useOwnWords();
  const name = link.peer.name;

  // The host's count; the guest's copy arrives in `duelSetup` (null until it does).
  const [count, setCount] = useState<number | null>(link.host ? defaultCount : null);
  const [source, setSource] = useState<Source>(() => struggling.length > 0 || collections.length === 0
    ? { kind: 'struggling' } : { kind: 'collection', id: collections[0].id });
  const [picking, setPicking] = useState(false);
  const [ready, setReady] = useState(false);
  const [them, setThem] = useState<{ pick: DuelPick | null; ready: boolean; words: string[] }>({ pick: null, ready: false, words: [] });

  const halves = duelHalves(count ?? defaultCount);
  const n = link.host ? halves.host : halves.guest;
  const theirN = link.host ? halves.guest : halves.host;
  const chosen = source.kind === 'collection' ? collections.find((c) => c.id === source.id) : undefined;
  const from = source.kind === 'struggling' ? struggling : chosen?.words ?? NONE;
  const pick: DuelPick = source.kind === 'struggling'
    ? { kind: 'struggling', name: intl.formatMessage({ id: 'world.duelSetup.struggling' }), size: struggling.length }
    : { kind: 'collection', name: chosen?.name ?? '', size: from.length };
  // Shuffled once per choice and share, so the words don't change under a player who's
  // already Ready (nor with every render, which would send them again each time).
  const choice = `${source.kind === 'collection' ? source.id : 'struggling'}|${n}|${from.length}`;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const words = useMemo(() => fillHalf(shuffle(from), shuffle(wordPool), n), [choice]);

  // The latest of everything, for the one listener below.
  const now = useRef({ count, pick, ready, words });
  now.current = { count, pick, ready, words };

  useEffect(() => {
    let hello = 0;
    const off = link.listen((d) => {
      if (link.host) {
        if (d.kind === 'duelHi') link.send({ kind: 'duelSetup', count: now.current.count, pick: now.current.pick });
        else if (d.kind === 'duelPick') setThem({ pick: parsePick(d.pick), ready: d.ready === true, words: parseWords(d.words, Math.max(...counts)) });
      } else if (d.kind === 'duelSetup') {
        window.clearInterval(hello);
        const c = parseCount(d.count, counts);
        // A new count means a new share of words: Ready again.
        if (c !== null && c !== now.current.count) { setCount(c); setReady(false); }
        setThem((t) => ({ ...t, pick: parsePick(d.pick) }));
      } else if (d.kind === 'duelGo') onGo({ halves: [] });
    });
    if (!link.host) {
      const hi = () => link.send({ kind: 'duelHi' });
      hi();
      hello = window.setInterval(hi, 1500);
    }
    return () => { window.clearInterval(hello); off(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `counts` is the game's constant
  }, [link, onGo]);

  // Each side tells the other what it picked, whenever that changes.
  const sig = `${count}|${pick.kind}|${pick.name}|${pick.size}|${ready}|${words.join(',')}`;
  useEffect(() => {
    if (link.host) link.send({ kind: 'duelSetup', count, pick });
    else if (count !== null) link.send({ kind: 'duelPick', pick, ready, words: ready ? words : [] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  const changeCount = (c: number) => { setCount(c); setThem((t) => ({ ...t, ready: false })); };
  const changeSource = (s: Source) => { setSource(s); setReady(false); };
  const start = () => {
    link.send({ kind: 'duelGo' });
    onGo({ halves: [{ words, n: halves.host }, { words: them.words, n: halves.guest }] });
  };

  if (left) return null;
  if (count === null) return <PixelLoader label={<FormattedMessage id="world.duelWaiting" values={{ name }} />} />;

  const short = from.length < n;
  const label = 'text-[11px] font-extrabold uppercase tracking-wide text-[var(--px-muted)] mb-1.5';

  return (
    <div className="space-y-4">
      {link.host ? (
        <div>
          <p className={label}><FormattedMessage id="world.duelSetup.count" /></p>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${counts.length}, minmax(0, 1fr))` }}>
            {counts.map((c) => (
              <PixelButton key={c} size="sm" tone={c === count ? 'gold' : 'paper'} aria-pressed={c === count} onClick={() => changeCount(c)}>
                <span className="px-num !text-[16px]">{c}</span>
              </PixelButton>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-inset px-notch p-3 flex items-center justify-between">
          <span className="text-[14px]"><FormattedMessage id="world.duelSetup.hostPicked" values={{ name }} /></span>
          <span className="px-num !text-[18px] text-[var(--px-gold)]"><FormattedMessage id="world.duelSetup.words" values={{ count }} /></span>
        </div>
      )}

      <div>
        <p className={label}><FormattedMessage id="world.duelSetup.from" /></p>
        <div className="flex h-1.5 rounded-full overflow-hidden mb-2">
          <i className="bg-[var(--px-sky)]" style={{ flex: n }} />
          <i className="bg-[#c9a6ff]" style={{ flex: theirN }} />
        </div>

        <div className="rounded-xl border border-[rgba(138,184,255,0.4)] bg-[rgba(138,184,255,0.1)] p-3 space-y-2">
          <p className="flex justify-between text-[13px] font-extrabold">
            <FormattedMessage id="world.duelSetup.yours" values={{ n }} />
            <span className="font-semibold text-[12px] text-[var(--px-muted)]"><FormattedMessage id="world.duelSetup.youChoose" /></span>
          </p>
          <div className="grid grid-cols-2 gap-2">
            <PixelButton size="sm" tone={source.kind === 'struggling' ? 'gold' : 'paper'} aria-pressed={source.kind === 'struggling'}
              className="flex-col !items-start !gap-0" onClick={() => changeSource({ kind: 'struggling' })}>
              <span><FormattedMessage id="world.duelSetup.struggling" /></span>
              <span className="text-[11px] opacity-75"><FormattedMessage id="world.duelSetup.words" values={{ count: struggling.length }} /></span>
            </PixelButton>
            <PixelButton size="sm" tone={source.kind === 'collection' ? 'gold' : 'paper'} aria-pressed={source.kind === 'collection'}
              className="flex-col !items-start !gap-0" onClick={() => setPicking(true)} disabled={collections.length === 0}>
              <span><FormattedMessage id="world.duelSetup.collection" /></span>
              <span className="text-[11px] opacity-75 truncate max-w-full">
                {chosen ? chosen.name : <FormattedMessage id="world.duelSetup.pickOne" />}
              </span>
            </PixelButton>
          </div>
          {short && (
            <p className="text-[12px] leading-snug text-[var(--px-gold)]">
              <FormattedMessage id="world.duelSetup.topUp" values={{ have: from.length, more: n - from.length }} />
            </p>
          )}
        </div>

        <div className="mt-2 rounded-xl border border-[rgba(201,166,255,0.35)] bg-[rgba(201,166,255,0.1)] p-3 space-y-1">
          <p className="flex justify-between text-[13px] font-extrabold">
            <FormattedMessage id="world.duelSetup.theirs" values={{ name, n: theirN }} />
            <span className="font-semibold text-[12px] text-[var(--px-muted)]"><FormattedMessage id="world.duelSetup.theyChoose" values={{ name }} /></span>
          </p>
          <p className="flex justify-between text-[13px] text-[var(--px-muted)]">
            {them.pick ? (
              <>
                <span className="truncate">{them.pick.kind === 'collection'
                  ? <><FormattedMessage id="world.duelSetup.collection" /> · {them.pick.name}</>
                  : them.pick.name}</span>
                <span className="shrink-0"><FormattedMessage id="world.duelSetup.words" values={{ count: them.pick.size }} /></span>
              </>
            ) : <FormattedMessage id="world.duelSetup.choosing" />}
          </p>
        </div>
      </div>

      <div className="pt-3 border-t border-[var(--px-trim)] flex items-center gap-3">
        {link.host ? (
          <>
            <PixelButton tone="gold" className="flex-1" disabled={!them.ready} onClick={start}>
              <FormattedMessage id="world.duelSetup.start" />
            </PixelButton>
            <p className={`text-[13px] font-bold ${them.ready ? 'text-[var(--px-jade)]' : 'text-[var(--px-muted)]'}`}>
              <FormattedMessage id={them.ready ? 'world.duelSetup.isReady' : 'world.duelSetup.notYet'} values={{ name }} />
            </p>
          </>
        ) : (
          <>
            <PixelButton tone={ready ? 'paper' : 'jade'} aria-pressed={ready} onClick={() => setReady(!ready)}>
              <FormattedMessage id={ready ? 'world.duelSetup.unready' : 'world.duelSetup.ready'} />
            </PixelButton>
            <p className="text-[13px] font-bold text-[var(--px-muted)]"><FormattedMessage id="world.duelSetup.hostStarts" values={{ name }} /></p>
          </>
        )}
      </div>

      {/* One of your collections, as a sheet over the setup. */}
      {picking && (
        <div className="absolute inset-0 z-10 flex flex-col justify-end bg-black/40" onClick={() => setPicking(false)}>
          <div className="px-in-up max-h-[70%] flex flex-col rounded-t-3xl border-t border-[var(--px-trim)] bg-[var(--px-paper)] backdrop-blur-xl p-4 pb-[calc(1rem+var(--sab,0px))]"
            onClick={(e) => e.stopPropagation()}>
            <p className={label}><FormattedMessage id="world.duelSetup.collections" /></p>
            <div className="w-full max-w-[560px] mx-auto space-y-1.5 overflow-y-auto">
              {collections.map((c) => {
                const on = source.kind === 'collection' && source.id === c.id;
                return (
                  <button key={c.id} onClick={() => { changeSource({ kind: 'collection', id: c.id }); setPicking(false); }}
                    className={`w-full flex justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-[14px] font-bold ${on ? 'bg-[rgba(244,207,122,0.15)] ring-1 ring-[var(--px-gold)]' : 'bg-white/5 hover:bg-white/10'}`}>
                    <span className="truncate">{c.name}</span>
                    <span className="shrink-0 text-[12px] font-semibold text-[var(--px-muted)]">{c.words.length}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
