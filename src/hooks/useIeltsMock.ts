import { useCallback, useEffect, useRef, useState } from 'react';
import { nextIeltsQuestion } from '../lib/ieltsSpeakingApi';
import { MOCK_MAX_SECONDS, START_TALKING, type MockSection } from '../lib/ieltsMock';
import { MIN_SPOKEN_WORDS, spokenWords, type SpokenTurn } from '../../supabase/functions/_shared/ieltsSpeaking.ts';
import type { SpokenRun } from '../lib/ieltsSpeakingScore';
import { canScorePronunciation, scoreSentencePronunciation } from '../lib/pronunciation';
import { speakText, stopSpeaking, warmSpeech } from '../lib/tts';
import { useVoiceRecorder, type SilenceStop } from './useVoiceRecorder';

// Sits a learner through a mock IELTS Speaking test (lib/ieltsMock), headless:
// the examiner asks aloud, the microphone opens by itself, and the answer is
// written down before the next question. Nothing here marks it — `runs` is what
// goes to be marked, a part at a time.
//
// With `adaptive` the next question is fitted to the last answer by the AI
// (Pro). That is a nicety the test never waits long for: the question on the
// list stands in whenever it's slow, refused or offline.

const EXAMINER_VOICE = 'bf_emma';
/** A thinking pause isn't the end of an answer; in the long turn even less so. */
const ANSWER_QUIET: SilenceStop = { quietMs: 3500, noVoiceMs: 12000 };
const LONG_TURN_QUIET: SilenceStop = { quietMs: 7000, noVoiceMs: 20000 };
/** Two misses in a row and the AI is left alone for the rest of the test. */
const MAX_AI_MISSES = 2;
/** How long asking again waits for the thrown-away recording to be done with. */
const DROP_WAIT_MS = 15_000;
/** How long marking waits for the device's own sound scores to finish. */
const SOUNDS_WAIT_MS = 8000;

export type MockPhase =
  | 'ready'
  | 'starting'   // asking for the microphone
  | 'no-mic'     // refused or missing: can't sit the test
  | 'asking'     // the examiner is speaking
  | 'prep'       // the minute with the cue card
  | 'answering'
  | 'missed'     // nothing was heard: try again, or move on
  | 'thinking'   // between an answer and the next question
  | 'done';

export interface MockAnswer extends SpokenTurn {
  section: number;
  audio: Blob | null;
}

export function useIeltsMock(sections: MockSection[], { adaptive, onDone }: { adaptive: boolean; onDone: () => void }) {
  const [phase, setPhaseState] = useState<MockPhase>('ready');
  const [at, setAt] = useState({ section: 0, question: 0 });
  /** What the examiner actually asked — perhaps not what was on the list. */
  const [asked, setAsked] = useState('');
  const [answers, setAnswers] = useState<MockAnswer[]>([]);

  // The test moves on from callbacks (speech ending, a transcript landing), so
  // where it is lives in refs too; `step` goes up whenever something newer has
  // taken over, and anything still awaiting checks it.
  const phaseRef = useRef<MockPhase>('ready');
  const setPhase = useCallback((p: MockPhase) => { phaseRef.current = p; setPhaseState(p); }, []);
  const step = useRef(0);
  const pos = useRef({ section: 0, question: 0, asked: '' });
  const answersRef = useRef<MockAnswer[]>([]);
  const take = useRef<{ audio: Blob; seconds: number } | null>(null);
  /** A recording thrown away (the question was asked again) whose transcript is still to come.
   *  The microphone waits for it: the recorder tells only one story at a time. */
  const dropped = useRef<{ settled: Promise<void>; settle: () => void } | null>(null);
  const misses = useRef(0);
  const abort = useRef<AbortController | null>(null);
  /** Sound scores by section, worked through one at a time behind the test. */
  const sounds = useRef<{ scores: number[][]; queue: Promise<void> }>({ scores: [], queue: Promise.resolve() });
  const onDoneRef = useRef(onDone);
  useEffect(() => { onDoneRef.current = onDone; });

  const question = sections[at.section].questions[at.question];
  const longTurn = !!question.card;

  const recorder = useVoiceRecorder({
    maxMs: 120_000,
    stopOnSilence: longTurn ? LONG_TURN_QUIET : ANSWER_QUIET,
    onAudio: (audio, spokenMs) => { if (!dropped.current) take.current = { audio, seconds: Math.round(spokenMs / 1000) }; },
    onTranscript: (text) => {
      if (dropped.current) { dropped.current.settle(); dropped.current = null; return; }
      if (phaseRef.current === 'answering') answered(text.trim());
    },
  });
  const { start: record, stop: stopRecording } = recorder;

  const listen = useCallback(() => {
    step.current++;
    take.current = null;
    setPhase('answering');
    void record({ maxMs: MOCK_MAX_SECONDS[sections[pos.current.section].part] * 1000 });
  }, [record, sections, setPhase]);

  const ask = useCallback(async (section: number, questionAt: number, text: string, withIntro = true) => {
    const token = ++step.current;
    const q = sections[section].questions[questionAt];
    pos.current = { section, question: questionAt, asked: text };
    setAt({ section, question: questionAt });
    setAsked(text);
    setPhase('asking');
    await speakText([withIntro && q.intro, text].filter(Boolean).join(' '), { voice: EXAMINER_VOICE }).catch(() => {});
    if (dropped.current) await Promise.race([dropped.current.settled, new Promise((r) => setTimeout(r, DROP_WAIT_MS))]);
    if (step.current !== token) return;
    dropped.current = null;
    if (q.card) setPhase('prep'); else listen();
  }, [sections, listen, setPhase]);

  /** The minute is over, or they're ready before it is. */
  const startTalking = useCallback(async () => {
    if (phaseRef.current !== 'prep') return;
    const token = ++step.current;
    setPhase('asking');
    await speakText(START_TALKING, { voice: EXAMINER_VOICE }).catch(() => {});
    if (step.current === token) listen();
  }, [listen, setPhase]);

  const next = useCallback(async () => {
    const { section, question: questionAt } = pos.current;
    const last = questionAt + 1 >= sections[section].questions.length;
    if (last && section + 1 >= sections.length) {
      step.current++;
      setPhase('done');
      onDoneRef.current();
      return;
    }
    const to = last ? { section: section + 1, question: 0 } : { section, question: questionAt + 1 };
    const planned = sections[to.section].questions[to.question];
    const turns = answersRef.current.filter((a) => a.section === to.section).map(({ question: q, answer }) => ({ question: q, answer }));
    let text: string | null = null;
    if (adaptive && planned.followsOn && turns.length && misses.current < MAX_AI_MISSES) {
      const token = ++step.current;
      setPhase('thinking');
      abort.current = new AbortController();
      text = await nextIeltsQuestion(sections[to.section].part, turns, planned.ask, abort.current.signal);
      if (step.current !== token) return;
      misses.current = text ? 0 : misses.current + 1;
    }
    void ask(to.section, to.question, text ?? planned.ask);
  }, [sections, adaptive, ask, setPhase]);

  const answered = (text: string) => {
    if (!text) { setPhase('missed'); return; }
    const { section, asked: q } = pos.current;
    const recorded = take.current;
    const answer: MockAnswer = { section, question: q, answer: text, audio: recorded?.audio ?? null, ...(recorded?.seconds ? { seconds: recorded.seconds } : {}) };
    answersRef.current = [...answersRef.current, answer];
    setAnswers(answersRef.current);
    if (recorded && canScorePronunciation()) {
      const s = sounds.current;
      s.queue = s.queue.then(async () => {
        const r = await scoreSentencePronunciation(recorded.audio, text).catch(() => null);
        if (r && r !== 'too-long') (s.scores[section] ??= []).push(r.score);
      });
    }
    void next();
  };

  /** Asks for the microphone first, so its prompt never lands on top of a question. */
  const start = useCallback(async () => {
    const token = ++step.current;
    setPhase('starting');
    // The first lines are fetched while the prompt is up.
    const first = sections[0].questions[0];
    warmSpeech([first.intro, first.ask].filter(Boolean).join(' '), { voice: EXAMINER_VOICE });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      if (step.current === token) setPhase('no-mic');
      return;
    }
    if (step.current !== token) return;
    answersRef.current = [];
    setAnswers([]);
    sounds.current = { scores: [], queue: Promise.resolve() };
    misses.current = 0;
    void ask(0, 0, first.ask);
  }, [sections, ask, setPhase]);

  /** Hear the question once more, as the real test allows. Not the long turn's: its card stays up. */
  const repeat = useCallback(() => {
    const { section, question: q, asked: text } = pos.current;
    if (sections[section].questions[q].card) return;
    if (phaseRef.current !== 'answering' && phaseRef.current !== 'missed') return;
    if (phaseRef.current === 'answering') {
      let settle = () => {};
      const settled = new Promise<void>((r) => { settle = r; });
      dropped.current = { settled, settle };
      stopRecording();
    }
    void ask(section, q, text, false);
  }, [ask, sections, stopRecording]);

  /** What each part sends to be marked, once its sounds are scored or have taken too long. */
  const runFor = useCallback(async (section: number): Promise<SpokenRun> => {
    await Promise.race([sounds.current.queue, new Promise((r) => setTimeout(r, SOUNDS_WAIT_MS))]);
    const turns = answersRef.current.filter((a) => a.section === section)
      .map(({ question: q, answer, seconds }) => ({ question: q, answer, ...(seconds ? { seconds } : {}) }));
    const scores = sounds.current.scores[section] ?? [];
    return {
      turns, readModel: 0,
      pronunciation: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
      enough: spokenWords(turns) >= MIN_SPOKEN_WORDS,
    };
  }, []);

  useEffect(() => () => { step.current++; abort.current?.abort(); stopSpeaking(); }, []);

  return {
    phase: phase === 'answering' && (recorder.phase === 'denied' || recorder.phase === 'unsupported') ? 'no-mic' as const : phase,
    /** The answer is in and being written down. */
    writing: phase === 'answering' && recorder.phase === 'thinking',
    recording: phase === 'answering' && recorder.phase === 'recording',
    at, question, asked, answers,
    /** The microphone's loudness, 0–1. */
    level: recorder.level,
    modelProgress: recorder.modelProgress,
    /** Some words are in, so asking again would throw an answer away. */
    speaking: recorder.live.trim() !== '',
    start, startTalking, repeat, skip: next, tryAgain: listen, finishAnswer: stopRecording, runFor,
  };
}
export type IeltsMock = ReturnType<typeof useIeltsMock>;
