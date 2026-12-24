import { useEffect, useRef, useState } from 'react';
import type { Dialogue } from '../../data/englishDialogues';
import { gradeDictation } from '../../lib/listeningRules';
import { LINE_PASS, LineEar } from './lineTurn';

export interface LineScore { words: { word: string; ok: boolean }[]; pct: number }
export interface PlayerTotal { pct: number; lines: number; heard: boolean }

/** How much of `line` is in what was heard: each of its words heard or not. Extra words don't count against it. */
export function scoreLine(line: string, heard: string): LineScore {
  const { words } = gradeDictation(line, heard);
  const ok = words.filter((w) => w.ok).length;
  return { words, pct: words.length ? Math.round((ok / words.length) * 100) : 0 };
}

/**
 * Each line of the dialogue scored against what its speaker was heard to say while it was the
 * line being read: hand every caption to `hear` as it comes, yours and theirs. Both screens hear
 * the same captions, so both come to the same scores. `round` goes up each time a dialogue starts
 * or starts over, and the scores with it.
 */
export function useLineScores(dialogue: Dialogue | undefined, script: { id: string; at: number } | null, round: number, mine: 'a' | 'b') {
  const [kept, setKept] = useState<{ round: number; lines: Record<number, string> }>({ round, lines: {} });
  const heard = kept.round === round ? kept.lines : {};
  const now = useRef({ dialogue, script, round, mine });
  const ears = useRef({ me: new LineEar(), them: new LineEar() });

  const keep = (r: number, at: number, text: string) => {
    if (text) setKept((k) => ({ round: r, lines: { ...(k.round === r ? k.lines : {}), [at]: text } }));
  };

  // A new line: its speaker may have come in before the turn moved on.
  const at = script?.at, id = script?.id;
  useEffect(() => {
    now.current = { dialogue, script, round, mine };
    const line = dialogue && at !== undefined ? dialogue.lines[at] : undefined;
    if (!line || at === undefined) return;
    const early = at > 0 && dialogue!.lines[at - 1].speaker !== line.speaker;
    keep(round, at, ears.current[line.speaker === mine ? 'me' : 'them'].open(Date.now(), early));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, at, round, mine]);

  const hear = (who: 'me' | 'them', text: string) => {
    const said = ears.current[who].hear(text, Date.now());
    const { dialogue: d, script: s, round: r, mine: m } = now.current;
    const line = d && s ? d.lines[s.at] : undefined;
    if (line && s && (line.speaker === m) === (who === 'me')) keep(r, s.at, said);
  };

  /** What has been heard of a line so far. */
  const heardAt = (at: number) => heard[at] ?? '';

  const scoreAt = (at: number): LineScore | null => {
    const said = heard[at];
    return dialogue && said ? scoreLine(dialogue.lines[at].text, said) : null;
  };

  const totalFor = (speaker: 'a' | 'b'): PlayerTotal => {
    const lines = dialogue?.lines.map((l, i) => ({ l, i })).filter(({ l }) => l.speaker === speaker) ?? [];
    const scores = lines.map(({ i }) => scoreAt(i)?.pct ?? 0);
    return {
      pct: scores.length ? Math.round(scores.reduce((x, y) => x + y, 0) / scores.length) : 0,
      lines: scores.filter((p) => p >= LINE_PASS).length,
      heard: lines.some(({ i }) => heard[i] !== undefined),
    };
  };

  return { hear, heardAt, scoreAt, me: totalFor(mine), them: totalFor(mine === 'a' ? 'b' : 'a') };
}
