// POST /word with `stream: true`: the card's top half while the rest is still being
// written. The answer comes as JSON lines (application/x-ndjson):
//
//   { type: 'partial', word }               the fields finished so far, as often as they grow
//   { type: 'done', word, suggestions }     the same body POST /word answers without streaming
//   { type: 'error', status, error }        what would have been a non-200 reply
//
// A partial is display-only — headword, sound, meaning, examples — never stored or cached
// by the client; `done` replaces it.

import { corsHeaders } from '../_shared/ai.ts';
import { finishedFields } from '../_shared/partialJson.ts';
import type { WordData } from './types.ts';

export interface Reply {
  status: number;
  body: Record<string, unknown>;
}

const TEXT_FIELDS = ['word', 'partOfSpeech', 'definition', 'shortDefinition', 'translation', 'level'] as const;
const LIST_FIELDS = ['examples', 'synonyms', 'antonyms', 'collocations'] as const;

/** The showable part of a reply still being written; null until there's a headword, or for a verdict. */
export function previewOf(raw: string): WordData | null {
  const fields = finishedFields(raw);
  if (fields.valid === false || typeof fields.word !== 'string' || !fields.word) return null;
  const out: Record<string, unknown> = {};
  for (const key of TEXT_FIELDS) {
    if (typeof fields[key] === 'string' && fields[key]) out[key] = fields[key];
  }
  for (const key of LIST_FIELDS) {
    const list = fields[key];
    if (Array.isArray(list)) out[key] = list.filter((each) => typeof each === 'string');
  }
  const phonetics = fields.phonetics;
  if (phonetics && typeof phonetics === 'object' && !Array.isArray(phonetics)) {
    out.phonetics = Object.fromEntries(
      Object.entries(phonetics).filter(([, ipa]) => typeof ipa === 'string'),
    );
  }
  return out as WordData;
}

/** Calls `onPreview` each time the preview of a growing reply gains a field. */
export function previewer(onPreview: (word: WordData) => void): (soFar: string) => void {
  let shown = '';
  return (soFar) => {
    const preview = previewOf(soFar);
    if (!preview) return;
    const key = JSON.stringify(preview);
    if (key === shown) return;
    shown = key;
    onPreview(preview);
  };
}

/** Runs a lookup, sending each preview as it comes and the reply last. */
export function streamReply(run: (onPreview: (word: WordData) => void) => Promise<Reply>): Response {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (line: unknown) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
      try {
        const reply = await run((word) => send({ type: 'partial', word }));
        if (reply.status === 200) send({ type: 'done', ...reply.body });
        else send({ type: 'error', status: reply.status, error: reply.body.error ?? 'Something went wrong.' });
      } catch (err) {
        console.error('[word] stream', err);
        send({ type: 'error', status: 500, error: 'Something went wrong.' });
      }
      controller.close();
    },
  });
  return new Response(body, {
    headers: { ...corsHeaders, 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-cache' },
  });
}
