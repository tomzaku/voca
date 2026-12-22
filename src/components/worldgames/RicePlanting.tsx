import { useCallback, useEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useCollections } from '../../hooks/useCollections';
import { getMotherLanguage } from '../../lib/languages';
import { shuffle } from '../../lib/quizEngine';
import { bringIn, gradeOf, HILLS, loadGranary, ROWS, seedlingOrder, type Hill } from '../../lib/ricePlanting';
import { playCorrect, playSelect, playWin, playWrong } from '../../lib/sfx';
import { speakText, stopSpeaking } from '../../lib/tts';
import { cachedWordData, generateWordData, WORD_LIST } from '../../lib/wordService';
import type { VocabularyWord } from '../../types';
import { HudClose, Kbd, PixelButton, PixelIcon } from './pixel';
import { PxWordReveal } from './PxWordReveal';

// Cấy lúa in the paddies towards Vỹ Dạ: each seedling is a definition and
// four words — pick the word and it's planted; a wrong pick wilts. Either
// way the word is shown next — its meaning, definition and examples with
// their translations, the rest a tap away — so every seedling teaches. A
// full paddy grows green, then gold, and what took is brought in as sheaves.
//
// The seedlings come in as their words load, the ones already on this device
// first, so planting starts as soon as there's one; the word's data is kept
// for the card shown after answering, which so needs no second fetch.
// 1–4 pick, Space or Enter moves on, Esc leaves. The rules are lib/ricePlanting.

interface Seedling { word: string; data: VocabularyWord; options: string[] }

type Phase =
  | { kind: 'plant'; picked: string | null }
  | { kind: 'growing'; stage: 0 | 1 | 2 }
  | { kind: 'harvest'; sheaves: number };

/** A seedling, as it stands at each stage, and one that wilted. */
const SHOOT = {
  young: ['#...#', '.#.#.', '..#..', '..#..'],
  green: ['#.#.#', '.###.', '#.#.#', '.###.', '..#..'],
  ripe: ['.#.#.', '#.#.#', '.###.', '#.#.#', '.###.', '..#..'],
  wilted: ['##...', '..#..', '..#..', '.##..'],
} as const;

const PICK_KEYS: Record<string, number> = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
const GROW_MS = 1100;

/** Three words to stand beside `word`, from the curated list. */
function decoys(word: string): string[] {
  const out = new Set<string>();
  while (out.size < 3) {
    const w = WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)].word;
    if (w.toLowerCase() !== word.toLowerCase()) out.add(w);
  }
  return [...out];
}

export function RicePlanting({ onClose }: { onClose: () => void }) {
  const [seedlings, setSeedlings] = useState<Seedling[]>([]);
  /** Every candidate word has loaded or failed: no more seedlings coming. */
  const [settled, setSettled] = useState(false);
  const [hills, setHills] = useState<Hill[]>([]);
  const [phase, setPhase] = useState<Phase>({ kind: 'plant', picked: null });
  const [granary, setGranary] = useState(loadGranary);
  const [more, setMore] = useState(false);
  const run = useRef(0);

  /** Load a paddy's seedlings, each joining the tray as its word arrives. */
  const fetchSeedlings = useCallback(() => {
    const id = ++run.current;
    const own = useCollections.getState().activeWords().map((w) => w.word);
    const pool = own.length >= HILLS ? own : [...own, ...shuffle(WORD_LIST.map((w) => w.word)).slice(0, HILLS * 2)];
    const order = seedlingOrder(pool, (w) => !!cachedWordData(w), shuffle);
    let left = order.length;
    for (const word of order) {
      generateWordData(word).then(
        (data) => {
          if (run.current !== id || !data.definition) return;
          setSeedlings((s) => (s.length >= HILLS ? s : [...s, { word, data, options: shuffle([word, ...decoys(word)]) }]));
        },
        () => { /* a word that won't load is skipped */ },
      ).finally(() => { if (run.current === id && --left === 0) setSettled(true); });
    }
  }, []);
  useEffect(() => { fetchSeedlings(); }, [fetchSeedlings]);
  useEffect(() => () => { run.current++; stopSpeaking(); }, []);

  const sow = () => {
    setSeedlings([]); setSettled(false); setHills([]); setMore(false);
    setPhase({ kind: 'plant', picked: null });
    fetchSeedlings();
  };

  // A paddy is as many hills as there were seedlings to fill it.
  const total = settled ? Math.min(HILLS, seedlings.length) : HILLS;
  const cols = Math.max(1, Math.ceil(total / ROWS));
  const planted = hills.length;
  // The seedling in hand — once answered it's among the hills, and stays
  // the one shown until you move on.
  const index = phase.kind === 'plant' && phase.picked ? planted - 1 : planted;
  const s = phase.kind === 'plant' ? seedlings[index] : undefined;
  const failed = settled && seedlings.length === 0;

  const pick = (option: string) => {
    if (phase.kind !== 'plant' || phase.picked || !s) return;
    const took = option === s.word;
    if (took) playCorrect(); else playWrong();
    setHills((h) => [...h, took ? 'took' : 'wilted']);
    setPhase({ kind: 'plant', picked: option });
  };

  /** On to the next seedling — or, the paddy full, let it grow. */
  const next = () => {
    if (phase.kind === 'harvest') { sow(); return; }
    if (phase.kind !== 'plant' || !phase.picked) return;
    stopSpeaking(); setMore(false);
    if (planted < total) { playSelect(); setPhase({ kind: 'plant', picked: null }); return; }
    setPhase({ kind: 'growing', stage: 0 });
  };

  // The rice grows on its own: young, green, gold, then the harvest.
  useEffect(() => {
    if (phase.kind !== 'growing') return;
    const t = window.setTimeout(() => {
      if (phase.stage < 2) { playSelect(); setPhase({ kind: 'growing', stage: (phase.stage + 1) as 1 | 2 }); return; }
      const sheaves = hills.filter((h) => h === 'took').length;
      playWin();
      setGranary((g) => bringIn(g, sheaves));
      setPhase({ kind: 'harvest', sheaves });
    }, GROW_MS);
    return () => window.clearTimeout(t);
  }, [phase, hills]);

  const act = useRef({ pick, next, onClose, options: s?.options ?? [] });
  useEffect(() => { act.current = { pick, next, onClose, options: s?.options ?? [] }; });

  // The keys stop here, so the world behind doesn't act on them too.
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const a = act.current;
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); a.onClose(); return; }
      if (e.code in PICK_KEYS) { e.preventDefault(); e.stopPropagation(); const o = a.options[PICK_KEYS[e.code]]; if (o && !e.repeat) a.pick(o); return; }
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) a.next(); }
    };
    window.addEventListener('keydown', down, true);
    return () => window.removeEventListener('keydown', down, true);
  }, []);

  const stage = phase.kind === 'growing' ? phase.stage : phase.kind === 'harvest' ? 2 : -1;
  const answered = phase.kind === 'plant' && !!phase.picked && !!s;

  return (
    <div className="px absolute inset-0 z-40 flex items-end sm:items-center justify-center p-3 bg-black/25" onKeyDown={(e) => e.stopPropagation()}>
      <div className="px-notch px-frame w-full max-w-[520px] p-4 px-in-up max-h-full flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
          <p className="px-title !text-[18px] text-[var(--px-gold)] flex items-center gap-2">
            <PixelIcon name="rice" size={2} /> <FormattedMessage id="world.riceTitle" />
          </p>
          <div className="flex items-center gap-2">
            <span className="px-num !text-[12px] px-inset px-notch px-2 py-1 text-[var(--px-muted)]">
              <FormattedMessage id="world.riceProgress" values={{ n: planted, of: total }} />
            </span>
            <HudClose inline onClick={onClose} />
          </div>
        </div>

        <Paddy hills={hills} total={total} cols={cols} stage={stage} next={phase.kind === 'plant' && !phase.picked ? planted : -1} />

        <div className="mt-3 min-h-0 overflow-y-auto -mx-1 px-1">
          {phase.kind === 'plant' && !s && (
            failed ? (
              <div className="space-y-2 py-2">
                <p className="text-[14px]"><FormattedMessage id="world.riceError" /></p>
                <PixelButton tone="paper" onClick={sow}><FormattedMessage id="world.riceRetry" /></PixelButton>
              </div>
            ) : <p className="text-[14px] text-[var(--px-muted)] animate-pulse py-6 text-center"><FormattedMessage id="world.riceLoading" /></p>
          )}

          {/* The question: a definition, and four seedlings to plant. */}
          {s && !answered && (
            <div className="space-y-2 px-in-up" key={s.word}>
              <p className="text-[12px] text-[var(--px-muted)]"><FormattedMessage id="world.riceAsk" /></p>
              <p className="px-notch px-inset px-3 py-2.5 text-[16px] leading-snug">{s.data.definition}</p>
              <div className="grid grid-cols-2 gap-2">
                {s.options.map((o, i) => (
                  <PixelButton key={o} tone="paper" block onClick={() => pick(o)}>{o}<Kbd>{i + 1}</Kbd></PixelButton>
                ))}
              </div>
            </div>
          )}

          {/* The answer: the word itself, what it means, how it's used. */}
          {s && answered && phase.kind === 'plant' && (
            <div className="space-y-2.5 px-in-up" key={`${s.word}-answer`}>
              <p className="text-[14px] font-bold" style={{ color: phase.picked === s.word ? 'var(--px-good)' : 'var(--px-bad)' }}>
                {phase.picked === s.word
                  ? <FormattedMessage id="world.riceTook" />
                  : <FormattedMessage id="world.riceWilted" values={{ picked: phase.picked }} />}
              </p>
              {more ? <div className="px-notch px-inset p-3"><PxWordReveal word={s.data} /></div> : <WordCard word={s.data} />}
              {!more && (
                <button className="text-[13px] text-[var(--px-sky)] hover:underline" onClick={() => setMore(true)}>
                  <FormattedMessage id="world.riceMore" />
                </button>
              )}
            </div>
          )}

          {phase.kind === 'growing' && <p className="text-[14px] text-[var(--px-gold)] animate-pulse py-6 text-center"><FormattedMessage id="world.riceGrowing" /></p>}

          {phase.kind === 'harvest' && (
            <div className="space-y-2 px-in-up py-2 text-center">
              <p className="px-title !text-[18px] text-[var(--px-gold)] flex items-center justify-center gap-2">
                <PixelIcon name="rice" size={3} /> <FormattedMessage id="world.riceHarvest" values={{ n: phase.sheaves }} />
              </p>
              <p className="text-[14px]"><FormattedMessage id={`world.riceGrade.${gradeOf(phase.sheaves, total)}`} /></p>
              <p className="text-[12px] text-[var(--px-muted)]"><FormattedMessage id="world.riceGranary" values={{ ...granary }} /></p>
            </div>
          )}
        </div>

        {/* The one way on, always in the same place. */}
        {(answered || phase.kind === 'harvest') && (
          <div className="mt-3 shrink-0">
            <PixelButton tone="gold" block onClick={next}>
              <FormattedMessage id={phase.kind === 'harvest' ? 'world.riceAgain' : planted < total ? 'world.riceNext' : 'world.riceGrow'} /><Kbd>Space</Kbd>
            </PixelButton>
          </div>
        )}
        {!answered && phase.kind !== 'harvest' && (
          <p className="mt-3 shrink-0 text-[12px] text-[var(--px-muted)] text-center">
            {granary.harvests === 0 ? <FormattedMessage id="world.riceGranaryEmpty" /> : <FormattedMessage id="world.riceGranary" values={{ ...granary }} />}
          </p>
        )}
      </div>
    </div>
  );
}

/** The paddy: water held in by earth banks, three rows of hills planted left
 *  to right, the next one marked. Green as it grows, gold when it's ripe. */
function Paddy({ hills, total, cols, stage, next }: { hills: Hill[]; total: number; cols: number; stage: number; next: number }) {
  const water = stage === 2 ? ['#c9a94e', '#9c7e34'] : stage === 1 ? ['#6aa860', '#3f7d4c'] : ['#8cc6d0', '#4e8fa8'];
  return (
    <div className="shrink-0 p-[6px] px-notch" style={{ background: '#6d8f4e', boxShadow: 'inset 0 -3px 0 #4f6a38' }}>
      <div
        className="relative overflow-hidden px-3 py-2 grid gap-y-1"
        style={{
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          background: `repeating-linear-gradient(0deg, transparent 0 13px, rgba(255,255,255,0.10) 13px 14px), linear-gradient(${water[0]}, ${water[1]})`,
          boxShadow: 'inset 0 3px 0 #5b4a30, inset 0 4px 0 rgba(0,0,0,0.15)',
          transition: 'background 700ms',
        }}
      >
        {Array.from({ length: ROWS }, (_, r) => (
          <div key={r} className="grid place-items-end justify-items-center h-10" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
            {Array.from({ length: cols }, (_, c) => {
              const i = r * cols + c, h = hills[i];
              if (i >= total) return <span key={i} />;
              const grid = !h ? null : h === 'wilted' ? SHOOT.wilted : stage === 2 ? SHOOT.ripe : stage === 1 ? SHOOT.green : SHOOT.young;
              const color = h === 'wilted' ? '#8a6234' : stage === 2 ? '#ffe07a' : stage === 1 ? '#b8f07c' : '#5fbf4a';
              return (
                <span key={i} className="relative flex flex-col items-center justify-end h-10 w-10">
                  {grid && <span className="px-in-up" style={{ color, filter: 'drop-shadow(0 1px 0 rgba(0,0,0,0.25))' }}><PixelIcon rows={grid} size={5} /></span>}
                  {/* Its ring in the water; the next to plant glows. */}
                  <span
                    className={`block h-1.5 rounded-[50%] ${i === next ? 'w-8 bg-white/70 animate-pulse' : grid ? 'w-6 bg-black/20' : 'w-5 bg-white/25'}`}
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The word after an answer: itself and how it sounds, what it means in your
 *  language, its definition, and two examples with their translations. */
function WordCard({ word }: { word: VocabularyWord }) {
  const headword = word.headword || word.word;
  const ipa = word.phonetics?.['en-US'] || word.phonetics?.['en-GB'];
  const say = (text: string) => { stopSpeaking(); void speakText(text, { phonetics: text === headword ? word.phonetics : undefined }); };
  return (
    <div className="px-notch px-inset p-3 space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-title !text-[24px] text-[var(--px-gold)] leading-none">{headword}</span>
        <button onClick={() => say(headword)} className="text-[var(--px-sky)]" aria-label={headword}><PixelIcon name="speaker" size={2} /></button>
        {ipa && <span className="text-[13px] text-[var(--px-muted)]">/{ipa.replace(/^\/+|\/+$/g, '')}/</span>}
        {word.partOfSpeech && <span className="text-[11px] px-1.5 py-0.5 border border-current/40 rounded-[2px] text-[var(--px-muted)]">{word.partOfSpeech}</span>}
      </div>
      {word.translation && (
        <p className="text-[17px] font-bold text-[var(--px-sky)] leading-snug">
          <span className="block text-[10px] font-normal uppercase tracking-wider text-[var(--px-muted)]">{getMotherLanguage()}</span>
          {word.translation}
        </p>
      )}
      <p className="text-[14px] leading-snug">{word.definition}</p>
      {word.examples.slice(0, 2).map((ex, i) => (
        <div key={ex} className="flex items-start gap-2 border-l-2 border-[#5a4630] pl-2">
          <p className="flex-1 text-[14px] leading-snug">
            <span className="italic">“{ex}”</span>
            {word.exampleTranslations?.[i] && <span className="block text-[13px] text-[var(--px-muted)]">{word.exampleTranslations[i]}</span>}
          </p>
          <button onClick={() => say(ex)} className="text-[var(--px-sky)] shrink-0" aria-label={ex}><PixelIcon name="speaker" size={2} /></button>
        </div>
      ))}
    </div>
  );
}
