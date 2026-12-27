import { useState, useCallback, useEffect, useRef } from 'react';
import { warm } from '../lib/api';
import { callChatAction } from '../lib/chatApi';
import { fixesFor, readReply, type ChatFix } from '../lib/chatFixes';
import { t } from '../i18n';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  /** The learner's messages only, once answered: what to say better. Absent on older chats. */
  fixes?: ChatFix[];
}

/** Topics older chats were held on, before every chat started from a page's own subject. */
const OLD_TOPICS: Record<string, string> = {
  'daily-life': 'conversation.topicDailyLife',
  travel: 'conversation.topicTravel',
  technology: 'conversation.topicTechnology',
  work: 'conversation.topicWork',
  food: 'conversation.topicFood',
  health: 'conversation.topicHealth',
  entertainment: 'conversation.topicEntertainment',
  culture: 'conversation.topicCulture',
  education: 'conversation.topicEducation',
  environment: 'conversation.topicEnvironment',
  random: 'conversation.topicRandom',
};

/** What a chat is about. */
export interface ChatSubject {
  /** `speaking`, or on older chats one of the topics above. */
  topicId: string;
  /** Shown in the header and used as the topic in the prompt. */
  label?: string;
  /** What it opens with: a question, or a scene to act out. */
  focus?: string;
}

/** The question itself where there is one, else the topic. */
export function chatTitle(s: ChatSubject): string {
  if (opener(s)) return s.focus!;
  return s.label ?? t(OLD_TOPICS[s.topicId] ?? 'conversation.speakingPractice');
}

/** A question can be asked as it stands, at once, without waiting on the AI to repeat it. */
const opener = (s: ChatSubject) => (s.focus?.trim().endsWith('?') && !s.focus.startsWith('Role-play') ? s.focus : null);

export function useEnglishChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [subject, setSubject] = useState<ChatSubject | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  /** The partner has spoken, and the corrections are still being written. */
  const [correcting, setCorrecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const flight = useRef<AbortController | null>(null);
  useEffect(() => () => flight.current?.abort(), []);

  /** Asks for the next line after `history`; null when it failed or was given up on. */
  const ask = useCallback(async (s: ChatSubject, history: ChatMessage[]) => {
    flight.current?.abort();
    const controller = new AbortController();
    flight.current = controller;
    setMessages(history);
    setError(null);
    setIsLoading(true);
    setCorrecting(false);
    const last = history[history.length - 1];
    // Once the partner has spoken the turn is over for the learner; the
    // corrections to what they said arrive a moment later.
    let said = false;
    const onSaid = (text: string) => {
      if (controller.signal.aborted || !text) return;
      said = true;
      setMessages([...history, { role: 'assistant', content: text }]);
      setIsLoading(false);
      setCorrecting(true);
    };
    try {
      const raw = await callChatAction(
        history.length ? 'reply' : 'start',
        {
          topicId: s.topicId,
          // Corrections come with every reply whichever mode it is; `feedback` only
          // repeats them in the text, where they'd be read aloud too.
          mode: 'smooth',
          topicLabel: s.label,
          focus: s.focus,
          ...(history.length && { messages: history.map(({ role, content }) => ({ role, content })) }),
        },
        { signal: controller.signal, onSaid },
      );
      if (controller.signal.aborted) return null;
      const reply = readReply(raw);
      const fixes = last ? fixesFor(last.content, reply.fixes) : [];
      setMessages([
        ...history.slice(0, -1),
        ...(last ? [{ ...last, fixes }] : []),
        { role: 'assistant', content: reply.text || t('conversation.noResponse') },
      ]);
      return fixes;
    } catch (err) {
      // With the reply already on screen, all that's lost is the corrections.
      if (!controller.signal.aborted && !said) setError(err instanceof Error ? err.message : String(err));
      return null;
    } finally {
      if (flight.current === controller) { flight.current = null; setIsLoading(false); setCorrecting(false); }
    }
  }, []);

  const stop = useCallback(() => {
    flight.current?.abort();
    flight.current = null;
    setIsLoading(false);
    setCorrecting(false);
    setError(null);
  }, []);

  const start = useCallback((s: ChatSubject) => {
    stop();
    setSubject(s);
    warm('/chat');
    const question = opener(s);
    if (question) setMessages([{ role: 'assistant', content: question }]);
    else void ask(s, []);
  }, [ask, stop]);

  const load = useCallback((s: ChatSubject, saved: ChatMessage[]) => {
    stop();
    setSubject(s);
    setMessages(saved);
  }, [stop]);

  const send = useCallback(
    async (content: string) => (subject ? ask(subject, [...messages, { role: 'user', content }]) : null),
    [ask, subject, messages],
  );
  /** A new chat that starts with the question already answered. */
  const answer = useCallback(async (s: ChatSubject & { focus: string }, content: string) => {
    setSubject(s);
    return ask(s, [{ role: 'assistant', content: s.focus }, { role: 'user', content }]);
  }, [ask]);
  /** After a failure: the same line again, as nothing was added since. */
  const retry = useCallback(async () => (subject ? ask(subject, messages) : null), [ask, subject, messages]);

  return { messages, subject, isLoading, correcting, error, start, load, send, answer, retry, stop };
}
