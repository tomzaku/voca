// Creating a conversation or a story waits on an AI, which regularly takes
// longer than the HTTP client's 8s default — on that default the browser
// cancelled the request while the server was still writing.

import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./supabase', () => ({
  supabase: { auth: { getSession: async () => ({ data: { session: { access_token: 'test' } } }) } },
}));
vi.stubEnv('VITE_SUPABASE_URL', 'http://test');

const { AI_TIMEOUT_MS } = await import('./aiProviders');
const { createSpeakingDialogue } = await import('./speakingApi');
const { createStoryGap } = await import('./storyGapsApi');

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('AI-written content gets the long timeout', () => {
  it.each([
    ['speaking', () => createSpeakingDialogue(['a', 'b', 'c'], '')],
    ['story-gaps', () => createStoryGap(['a', 'b', 'c'], 'en')],
  ])('%s', async (_, create) => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ dialogue: {}, storyGap: {} })));
    const timeout = vi.spyOn(AbortSignal, 'timeout');
    await create();
    expect(timeout).toHaveBeenCalledWith(AI_TIMEOUT_MS);
  });
});
