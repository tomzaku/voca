// Client for the English Practice conversations — proxied through the `chat`
// Supabase Edge Function, which holds the provider API key server-side. The
// browser only sends the signed-in user's Supabase JWT.
//
//   POST /chat/start    { topicId, mode, … }        → { text }
//   POST /chat/reply    { topicId, mode, messages, corrected? } → { text }
//   POST /chat/review   { topicId, messages }       → { text }
//   POST /chat/summary  { conversationText }        → { text }
//
// Separate from `aiProviders.ts` (the `ai` function) on purpose: practice chat
// is the chattiest AI feature we have, so it gets its own function to deploy
// and scale. The client picks one of the routes and passes small params,
// never a prompt — every prompt lives server-side. Practising requires Pro;
// the function enforces it. See supabase/functions/chat/index.ts.

import { ApiError, request } from './api';
import { t } from '../i18n';

/** One line of a streamed answer (`stream: true`). */
type StreamLine = { type: 'said' | 'done'; text: string } | { type: 'error'; error: string };

export type ChatAction = 'start' | 'reply' | 'review' | 'summary';

/** A turn can take a while to generate, and the drawer can be closed mid-flight. */
const TIMEOUT_MS = 60_000;

/**
 * Throws ApiError with the server's message — a failed turn is shown in the
 * conversation, not swallowed.
 */
export async function callChatAction(
  action: ChatAction,
  params: Record<string, unknown>,
  /** `onSaid` gets what the partner says as soon as it's whole, before the corrections that follow it. */
  opts: { signal?: AbortSignal; onSaid?: (text: string) => void } = {},
): Promise<string> {
  const { onSaid } = opts;
  const res = await request.post<StreamLine | { text: string }>(`/chat/${action}`, onSaid ? { ...params, stream: true } : params, {
    signal: opts.signal,
    timeout: TIMEOUT_MS,
    onLine: onSaid && ((line) => { const l = line as StreamLine; if (l.type === 'said') onSaid(l.text); }),
  });
  // A server from before streaming answers in one piece, with no `type`.
  if ('type' in res && res.type !== 'done') throw new ApiError(502, res.type === 'error' ? res.error : 'The answer stopped part way.');
  return res.text || t('conversation.noResponse');
}
