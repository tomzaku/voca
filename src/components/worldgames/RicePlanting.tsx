import { useCallback, useEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useCollections } from '../../hooks/useCollections';
import type { DuelQuestion } from '../../lib/wordDuel';
import { bringIn, gradeOf, HILLS, loadGranary, ROWS, type Hill } from '../../lib/ricePlanting';
import { playCorrect, playSelect, playWin, playWrong } from '../../lib/sfx';
import { speakText, stopSpeaking } from '../../lib/tts';
import { generateWordData } from '../../lib/wordService';
import type { VocabularyWord } from '../../types';
import { duelQuestions } from './duelQuestions';
import { HudClose, Kbd, PixelButton, PixelIcon } from './pixel';
import { PxWordReveal } from './PxWordReveal';

// Cấy lúa in the paddies towards Vỹ Dạ: each seedling is a definition and
// four words — pick the word and it's planted; a wrong pick wilts. Either
// way the word is then shown in full (PxWordReveal), so every seedling
// teaches its word whether it took or not. A full
// paddy grows green, then gold, and what took is brought in as sheaves.
// 1–4 pick, Space or Enter moves on, Esc leaves. The rules are lib/ricePlanting.

type Phase =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'plant'; picked: string | null }
  | { kind: 'growing'; stage: 0 | 1 | 2 }
  | { kind: 'harvest'; sheaves: number };

/** A seedling, as it stands at each stage, and one that wilted. */
const SHOOT = {
  young: ['#.#', '.#.', '.#.'],
  green: ['#.#.#', '.###.', '..#..', '..#..'],
  ripe: ['.#.#.', '#.#.#', '.###.', '..#..', '..#..'],
  wilted: ['##...', '..#..', '..#..'],
} as const;

const PICK_KEYS: Record<string, number> = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 };
const GROW_MS = 1100;

export function RicePlanting({ onClose }: { onClose: () => void }) {
  const [questions, setQuestions] = useState<DuelQuestion[]>([]);
  const [hills, setHills] = useState<Hill[]>([]);
  const [phase, setPhase] = useState<Phase>({ kind: 'loading' });
  const [granary, setGranary] = useState(loadGranary);

  /** Fetch a paddy's seedlings; the phase moves on only when they arrive. */
  const fetchSeedlings = useCallback(() => {
    const pool = useCollections.getState().activeWords().map((w) => w.word);
    duelQuestions(pool, HILLS).then(
      (qs) => { setQuestions(qs); setHills([]); setPhase({ kind: 'plant', picked: null }); },
      () => setPhase({ kind: 'error' }),
    );
  }, []);
  /** A fresh paddy: empty, and loading while its seedlings come. */
  const sow = () => { setPhase({ kind: 'loading' }); setHills([]); fetchSeedlings(); };
  useEffect(() => { fetchSeedlings(); }, [fetchSeedlings]);
  useEffect(() => () => stopSpeaking(), []);

  // The seedling in hand — once answered it's already counted among the
  // hills, and stays the one shown until you move on.
  const q = phase.kind === 'plant' ? questions[phase.picked ? hills.length - 1 : hills.length] : undefined;

  // The word in full, fetched while its question is up so it's ready the
  // moment you answer.
  const [detail, setDetail] = useState<{ for: string; word: VocabularyWord } | null>(null);
  const shown = q && detail?.for === q.word ? detail.word : null;
  useEffect(() => {
    if (!q) return;
    const ctrl = new AbortController();
    generateWordData(q.word, ctrl.signal).then((w) => setDetail({ for: q.word, word: w }), () => { /* the answer alone still teaches */ });
    return () => ctrl.abort();
  }, [q?.word]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (option: string) => {
    if (phase.kind !== 'plant' || phase.picked || !q) return;
    const took = option === q.word;
    if (took) playCorrect(); else playWrong();
    stopSpeaking(); void speakText(q.word);
    setHills((h) => [...h, took ? 'took' : 'wilted']);
    setPhase({ kind: 'plant', picked: option });
  };

  /** On to the next seedling — or, the paddy full, let it grow. */
  const next = () => {
    if (phase.kind === 'harvest') { sow(); return; }
    if (phase.kind !== 'plant' || !phase.picked) return;
    if (hills.length < questions.length) { playSelect(); setPhase({ kind: 'plant', picked: null }); return; }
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

  const act = useRef({ pick, next, onClose, options: q?.options ?? [] });
  useEffect(() => { act.current = { pick, next, onClose, options: q?.options ?? [] }; });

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

  const total = questions.length || HILLS;
  const cols = Math.ceil(total / ROWS);   // fewer seedlings when there weren't twelve good questions
  const stage = phase.kind === 'growing' ? phase.stage : phase.kind === 'harvest' ? 2 : -1;
  const planted = hills.length;

  return (
    <div className="px absolute inset-0 z-40 flex items-end sm:items-center justify-center p-3 bg-black/25" onKeyDown={(e) => e.stopPropagation()}>
      <div className="px-notch px-frame w-full max-w-[560px] p-4 px-in-up max-h-full overflow-y-auto">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="px-title !text-[18px] text-[var(--px-gold)] flex items-center gap-2">
              <PixelIcon name="rice" size={2} /> <FormattedMessage id="world.riceTitle" />
            </p>
            <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="world.riceWhere" /></p>
          </div>
          <HudClose inline onClick={onClose} />
        </div>

        {/* The paddy: still water, three rows of hills planted left to right. */}
        <div
          className="relative px-notch overflow-hidden p-3 grid gap-y-2"
          style={{
            gridTemplateRows: `repeat(${ROWS}, 1fr)`,
            background: stage === 2
              ? 'linear-gradient(#b89a4a, #8c7432)'
              : stage === 1 ? 'linear-gradient(#5f9a5a, #3f7a4a)' : 'linear-gradient(#7fb8c4, #4f8fa6)',
            transition: 'background 600ms',
            boxShadow: 'inset 0 3px 0 #4a6a50, inset 0 -2px 0 #8a6e48',
          }}
        >
          {Array.from({ length: ROWS }, (_, r) => (
            <div key={r} className="grid place-items-center h-10" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
              {Array.from({ length: cols }, (_, c) => {
                const i = r * cols + c, h = hills[i];
                if (i >= total) return <span key={i} />;
                const grid = !h ? null : h === 'wilted' ? SHOOT.wilted : stage === 2 ? SHOOT.ripe : stage === 1 ? SHOOT.green : SHOOT.young;
                const color = h === 'wilted' ? '#8a6a3c' : stage === 2 ? '#f2cc5c' : stage === 1 ? '#a8e070' : '#9ee07a';
                const here = phase.kind === 'plant' && !phase.picked && i === planted;
                return (
                  <span key={i} className="flex items-end justify-center h-10 w-10">
                    {grid
                      ? <span className="px-in-up" style={{ color }}><PixelIcon rows={grid} size={stage >= 1 && h === 'took' ? 6 : 5} /></span>
                      : <span className={`block w-2 h-1 mb-1 ${here ? 'bg-white/80 animate-pulse' : 'bg-black/20'}`} />}
                  </span>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-3 min-h-[11rem]">
          {phase.kind === 'loading' && <p className="text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.riceLoading" /></p>}

          {phase.kind === 'error' && (
            <div className="space-y-2">
              <p className="text-[14px]"><FormattedMessage id="world.riceError" /></p>
              <PixelButton tone="paper" onClick={sow}><FormattedMessage id="world.riceRetry" /></PixelButton>
            </div>
          )}

          {phase.kind === 'plant' && q && (
            <div className="space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-[12px] text-[var(--px-muted)]"><FormattedMessage id="world.riceAsk" /></p>
                <p className="px-num !text-[12px] text-[var(--px-muted)] shrink-0"><FormattedMessage id="world.riceProgress" values={{ n: planted, of: total }} /></p>
              </div>
              <p className="px-notch px-inset p-2 text-[15px] leading-snug">{q.prompt}</p>
              <div className="grid grid-cols-2 gap-2">
                {q.options.map((o, i) => {
                  const shown = !!phase.picked;
                  const tone = shown && o === q.word ? 'good' : shown && o === phase.picked ? 'bad' : 'paper';
                  return (
                    <PixelButton key={o} tone={tone} block onClick={() => pick(o)} disabled={shown && tone === 'paper'}>
                      {o}<Kbd>{i + 1}</Kbd>
                    </PixelButton>
                  );
                })}
              </div>
              {phase.picked && (
                <div className="flex items-center justify-between gap-2 px-in-up">
                  <p className="text-[14px]" style={{ color: phase.picked === q.word ? 'var(--px-good)' : 'var(--px-bad)' }}>
                    <FormattedMessage id={phase.picked === q.word ? 'world.riceRight' : 'world.riceWrong'} values={{ word: q.word }} />
                  </p>
                  <PixelButton tone="gold" onClick={next}>
                    <FormattedMessage id={planted < total ? 'world.riceNext' : 'world.riceGrow'} /><Kbd>Space</Kbd>
                  </PixelButton>
                </div>
              )}
              {phase.picked && (
                <div className="px-notch px-inset p-3 px-in-up">
                  {shown ? <PxWordReveal key={shown.word} word={shown} /> : <p className="text-[13px] text-[var(--px-muted)] animate-pulse"><FormattedMessage id="world.riceWordLoading" /></p>}
                </div>
              )}
            </div>
          )}

          {phase.kind === 'growing' && <p className="text-[14px] text-[var(--px-gold)] animate-pulse"><FormattedMessage id="world.riceGrowing" /></p>}

          {phase.kind === 'harvest' && (
            <div className="space-y-2 px-in-up">
              <p className="px-title !text-[17px] text-[var(--px-gold)] flex items-center gap-2">
                <PixelIcon name="rice" size={3} /> <FormattedMessage id="world.riceHarvest" values={{ n: phase.sheaves }} />
              </p>
              <p className="text-[14px]"><FormattedMessage id={`world.riceGrade.${gradeOf(phase.sheaves, total)}`} /></p>
              <PixelButton tone="gold" block onClick={sow}><FormattedMessage id="world.riceAgain" /><Kbd>Space</Kbd></PixelButton>
            </div>
          )}
        </div>

        {/* The granary: what's been brought in, on this device. */}
        <p className="px-inset px-notch p-2 mt-3 text-[13px] text-[var(--px-muted)]">
          {granary.harvests === 0
            ? <FormattedMessage id="world.riceGranaryEmpty" />
            : <FormattedMessage id="world.riceGranary" values={{ ...granary }} />}
        </p>
        <div className="mt-3 sm:hidden">
          <PixelButton tone="paper" block onClick={onClose}><FormattedMessage id="world.focusLeave" /></PixelButton>
        </div>
      </div>
    </div>
  );
}
