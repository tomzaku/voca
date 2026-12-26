// Runs every function's own handler in one local process, unmodified — no
// Docker, no Supabase CLI. Each function still calls `Deno.serve(handler)`
// itself when it's the entrypoint (see the `if (import.meta.main)` guard at
// the bottom of each index.ts); importing it here instead just gets the
// handler function without that guard firing, so there is exactly one
// implementation of every route, run two different ways.
//
// This still talks to the same Supabase Postgres project the deployed Edge
// Functions do (SUPABASE_URL / SUPABASE_ANON_KEY below) — only where the code
// executes has moved, not where the database lives.
//
//   deno run --watch --allow-net --allow-env --allow-read \
//     --env-file=supabase/functions/.env supabase/functions/_local/serve.ts
//
// or `npm run server:dev` from the repo root, which wraps the same command.

import aiCollectionWords from '../ai-collection-words/index.ts';
import aiIeltsSpeaking from '../ai-ielts-speaking/index.ts';
import aiIeltsWriting from '../ai-ielts-writing/index.ts';
import aiImproveWriting from '../ai-improve-writing/index.ts';
import aiMindmap from '../ai-mindmap/index.ts';
import aiMistakeDrills from '../ai-mistake-drills/index.ts';
import aiTranslateWord from '../ai-translate-word/index.ts';
import aiTutorReply from '../ai-tutor-reply/index.ts';
import aiTutorStart from '../ai-tutor-start/index.ts';
import aiWordDialogues from '../ai-word-dialogues/index.ts';
import captions from '../captions/index.ts';
import chat from '../chat/index.ts';
import collections from '../collections/index.ts';
import doodles from '../doodles/index.ts';
import friends from '../friends/index.ts';
import grammar from '../grammar/index.ts';
import hunts from '../hunts/index.ts';
import ieltsResults from '../ielts-results/index.ts';
import ieltsSubmissions from '../ielts-submissions/index.ts';
import me from '../me/index.ts';
import messages from '../messages/index.ts';
import mindmap from '../mindmap/index.ts';
import mistakes from '../mistakes/index.ts';
import notify from '../notify/index.ts';
import payments from '../payments/index.ts';
import pick from '../pick/index.ts';
import plan from '../plan/index.ts';
import practice from '../practice/index.ts';
import progress from '../progress/index.ts';
import questions from '../questions/index.ts';
import push from '../push/index.ts';
import questionSets from '../question-sets/index.ts';
import quizzes from '../quizzes/index.ts';
import settings from '../settings/index.ts';
import speaking from '../speaking/index.ts';
import speech from '../speech/index.ts';
import storyGaps from '../story-gaps/index.ts';
import streak from '../streak/index.ts';
import turn from '../turn/index.ts';
import teams from '../teams/index.ts';
import tests from '../tests/index.ts';
import vouchers from '../vouchers/index.ts';
import word from '../word/index.ts';
import wordNotes from '../word-notes/index.ts';
import writingTemplates from '../writing-templates/index.ts';

type Handler = (req: Request) => Response | Promise<Response>;

// Same names as the deployed routes (supabase/functions/<name>), so the exact
// same paths that hit /functions/v1/<name>/... in prod work here unprefixed.
const RESOURCES: Record<string, Handler> = {
  'ai-collection-words': aiCollectionWords,
  'ai-ielts-speaking': aiIeltsSpeaking,
  'ai-ielts-writing': aiIeltsWriting,
  'ai-improve-writing': aiImproveWriting,
  'ai-mindmap': aiMindmap,
  'ai-mistake-drills': aiMistakeDrills,
  'ai-translate-word': aiTranslateWord,
  'ai-tutor-reply': aiTutorReply,
  'ai-tutor-start': aiTutorStart,
  'ai-word-dialogues': aiWordDialogues,
  captions,
  chat,
  collections,
  doodles,
  friends,
  grammar,
  hunts,
  'ielts-results': ieltsResults,
  'ielts-submissions': ieltsSubmissions,
  me,
  messages,
  mindmap,
  mistakes,
  notify,
  payments,
  pick,
  plan,
  practice,
  progress,
  questions,
  push,
  'question-sets': questionSets,
  quizzes,
  settings,
  speaking,
  speech,
  'story-gaps': storyGaps,
  streak,
  turn,
  teams,
  tests,
  vouchers,
  word,
  'word-notes': wordNotes,
  'writing-templates': writingTemplates,
};

const PORT = Number(Deno.env.get('PORT')) || 8787;

Deno.serve({ port: PORT }, (req) => {
  const name = new URL(req.url).pathname.split('/').filter(Boolean)[0] ?? '';
  const handler = RESOURCES[name];
  if (!handler) {
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return handler(req);
});

console.log(`[local] serving ${Object.keys(RESOURCES).length} functions on http://localhost:${PORT}`);
console.log(`[local] Supabase project: ${Deno.env.get('SUPABASE_URL')}`);
