import { useEffect, useRef, useState } from 'react';
import type { Dialogue } from '../../data/englishDialogues';
import { gradeDictation } from '../../lib/listeningRules';

export interface LineScore { words: { word: string; ok: boolean }[]; pct: number }
export interface PlayerTotal { pct: number; lines: number; heard: boolean }

/** A line counts as read once this much of it came through. */
export const LINE_PASS = 70;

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
  useEffect(() => { now.current = { dialogue, script, round, mine }; });
  // Each speaker's last caption, and what it held when the line came up (said for an earlier one).
  const last = useRef({ me: '', them: '' });
  const base = useRef<{ key: string; text: string } | null>(null);

  const hear = (who: 'me' | 'them', text: string) => {
    const { dialogue: d, script: s, round: r, mine: m } = now.current;
    const line = d && s && s.at < d.lines.length ? d.lines[s.at] : null;
    if (line && s && (line.speaker === m) === (who === 'me')) {
      const key = `${r}:${s.id}:${s.at}`;
      if (base.current?.key !== key) base.current = { key, text: last.current[who] };
      const before = base.current.text;
      const fresh = before && text.startsWith(before) ? text.slice(before.length) : text;
      if (fresh.trim()) setKept((k) => ({ round: r, lines: { ...(k.round === r ? k.lines : {}), [s.at]: fresh } }));
    }
    last.current[who] = text;
  };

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

  return { hear, scoreAt, me: totalFor(mine), them: totalFor(mine === 'a' ? 'b' : 'a') };
}
