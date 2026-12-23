import { useEffect, useState } from 'react';
import { callAiAction } from '../lib/aiProviders';
import { ApiError } from '../lib/api';
import { CONV_VOICE_A, CONV_VOICE_B } from '../lib/tts';
import type { ScriptLine, Speaker } from './useScriptPlayer';

const VOICE: Record<Speaker, string> = { a: CONV_VOICE_A, b: CONV_VOICE_B };

function parse(raw: string): ScriptLine[] {
  return raw.split('\n').flatMap((line) => {
    const m = line.trim().match(/^([AB]):\s*(.+)$/);
    if (!m) return [];
    const speaker: Speaker = m[1] === 'A' ? 'a' : 'b';
    return [{ speaker, text: m[2], voice: VOICE[speaker] }];
  });
}

/**
 * A short AI-written conversation that uses `word` — the card's "Learn with
 * AI" and the world's word practice. Asked for on mount; `lines` is null while
 * it's on its way. A caller showing another word remounts.
 */
export function useWordDialogue(word: string) {
  const [lines, setLines] = useState<ScriptLine[] | null>(null);
  const [failed, setFailed] = useState(false);
  /** The server's own reason, when it gave one (signed out, out of quota). */
  const [reason, setReason] = useState<string | null>(null);
  // Each ask bumps `n`; `fresh` asks the server for a new conversation in
  // place of the one everyone shares (see ai-word-dialogues).
  const [ask, setAsk] = useState<{ n: number; fresh: boolean } | null>({ n: 0, fresh: false });

  useEffect(() => {
    if (!ask) return;
    const { fresh } = ask;
    setAsk(null); // eslint-disable-line react-hooks/set-state-in-effect
    callAiAction('word_dialogues', fresh ? { word, fresh } : { word })
      .then((raw) => {
        const parsed = parse(raw);
        if (parsed.length) setLines(parsed); else setFailed(true);
      })
      .catch((err) => { setReason(err instanceof ApiError ? err.message : null); setFailed(true); });
  }, [ask, word]);

  const request = (fresh: boolean) => {
    setLines(null);
    setFailed(false);
    setReason(null);
    setAsk((a) => ({ n: (a?.n ?? 0) + 1, fresh }));
  };
  return { lines, failed, reason, retry: () => request(false), renew: () => request(true) };
}
