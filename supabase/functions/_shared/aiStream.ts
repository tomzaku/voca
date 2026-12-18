// The configured provider's reply as it's written, for a route that shows it arriving
// (ai-improve-writing with `stream: true`). Same providers, keys and models as callProvider.

import { type ChatMessage, endpointFor, NO_USER_AGENT, providerSetup } from './ai.ts';

/** Each server-sent event's data, as JSON, from a streamed response body. */
async function* events(body: ReadableStream<Uint8Array>): AsyncGenerator<Record<string, unknown>> {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const data = line.startsWith('data:') ? line.slice(5).trim() : '';
      if (!data || data === '[DONE]') continue;
      try { yield JSON.parse(data); } catch { /* a keep-alive or a partial line */ }
    }
  }
}

async function failure(res: Response, model: string): Promise<Error> {
  const body = await res.text().catch(() => '');
  let msg = '';
  try { const err = JSON.parse(body); msg = err?.error?.message || err?.message || ''; } catch { /* not JSON */ }
  return new Error(`API error ${res.status} (model=${model})${msg ? `: ${msg}` : ''}`);
}

/** Calls the provider, handing each piece of text to `onText` as it comes; resolves to the whole reply. */
export async function streamProvider(
  system: string, messages: ChatMessage[], maxTokens: number, onText: (soFar: string) => void,
): Promise<string> {
  const { provider, apiKey, model, max } = providerSetup(maxTokens);
  console.log(`[ai] stream provider=${provider} model=${model} maxTokens=${max}`);
  const anthropic = provider === 'anthropic';
  const res = await fetch(anthropic ? 'https://api.anthropic.com/v1/messages' : endpointFor(provider), {
    method: 'POST',
    headers: anthropic
      ? { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', ...NO_USER_AGENT }
      : { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, ...NO_USER_AGENT },
    body: JSON.stringify(anthropic
      ? { model, max_tokens: max, system, messages, stream: true }
      : {
        model, max_tokens: max, stream: true,
        messages: [{ role: 'system', content: system }, ...messages],
        ...(provider === 'google' ? { reasoning_effort: 'none' } : {}),
      }),
  });
  if (!res.ok || !res.body) throw await failure(res, model);
  let text = '';
  for await (const e of events(res.body)) {
    const piece = anthropic
      ? (e.type === 'content_block_delta' ? (e.delta as { text?: string })?.text : undefined)
      : (e.choices as { delta?: { content?: string } }[] | undefined)?.[0]?.delta?.content;
    if (anthropic && e.type === 'error') throw new Error((e.error as { message?: string })?.message || 'AI provider error.');
    if (!piece) continue;
    text += piece;
    // Sonar's citation markers mean nothing here, as in callProvider.
    onText(provider === 'perplexity' ? text.replace(/\[\d+\]/g, '') : text);
  }
  return provider === 'perplexity' ? text.replace(/\[\d+\]/g, '') : text;
}
