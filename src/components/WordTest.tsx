import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { callAiAction } from '../lib/aiProviders';
import { WordDialogue } from './WordDialogue';
import { Highlight, TypingIndicator } from './WordChatParts';
import type { VocabularyWord } from '../types';

type Mode = 'sample' | 'chat';
type MsgRole = 'ai' | 'user';

// `error` bubbles are app text in the UI language, not part of the tutoring
// exchange — they're shown but never sent back to the AI or read aloud.
interface Message { role: MsgRole; text: string; error?: boolean }

interface ModeProps {
  wordData: VocabularyWord;
  /** On screen: the panel is open on this tab. */
  active: boolean;
}

const MAX_TURNS = 3;

// ─── Shared chat bubble UI ───────────────────────────────────────────

function Bubble({ msg, word }: { msg: Message; word: string }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex gap-2 items-start ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`px-3.5 py-2 rounded-2xl text-[15px] leading-relaxed max-w-[85%] whitespace-pre-wrap ${
        isUser
          ? 'bg-accent-purple/15 text-text-primary rounded-tr-sm'
          : 'bg-bg-tertiary text-text-primary rounded-tl-sm'
      }`}>
        {msg.error ? msg.text : <Highlight text={msg.text} word={word} />}
      </div>
    </div>
  );
}

// ─── Writing: a short chat with the tutor ───────────────────────────

function ChatMode({ wordData, active, sheet }: ModeProps & { sheet: boolean }) {
  const intl = useIntl();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [turn, setTurn] = useState(0);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Scrolls the list itself: scrollIntoView would drag the page along with it.
  useEffect(() => {
    const list = listRef.current;
    if (active && list) list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
  }, [messages, loading, active]);

  useEffect(() => {
    if (started) return;
    setStarted(true);
    setLoading(true);

    callAiAction('tutor_start', { word: wordData.word, definition: wordData.definition })
      .then((r) => { setMessages([{ role: 'ai', text: r.trim() }]); setTurn(1); })
      .catch(() => { setMessages([{ role: 'ai', text: intl.formatMessage({ id: 'quiz.wordTest.startFailed' }), error: true }]); setDone(true); })
      .finally(() => {
        setLoading(false);
        // Not on a phone: the keyboard would cover the question just asked.
        if (!sheet) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 100);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started, wordData]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const updated: Message[] = [...messages, { role: 'user', text }];
    setMessages(updated);
    setInput('');
    setLoading(true);

    const isLast = turn >= MAX_TURNS;
    const history = updated.filter((m) => !m.error).map((m) => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }));

    callAiAction('tutor_reply', { word: wordData.word, definition: wordData.definition, history, isLast })
      .then((r) => {
        setMessages([...updated, { role: 'ai', text: r.trim() }]);
        if (isLast) setDone(true); else setTurn((t) => t + 1);
      })
      .catch(() => setMessages([...updated, { role: 'ai', text: intl.formatMessage({ id: 'quiz.wordTest.somethingWrong' }), error: true }]))
      .finally(() => { setLoading(false); setTimeout(() => inputRef.current?.focus(), 100); });
  };

  return (
    <>
      <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 space-y-2.5">
        {messages.map((m, i) => <Bubble key={i} msg={m} word={wordData.word} />)}
        {loading && <TypingIndicator />}
      </div>
      <div className="px-4 pt-3 pb-5 border-t border-border">
        {done ? (
          // `turn` is still 0 when the tutor never started; that isn't a finish.
          turn > 0 && <p className="text-center text-sm font-bold text-accent-green"><FormattedMessage id="quiz.wordTest.complete" /></p>
        ) : (
          <>
            <p className="mb-2 text-xs font-bold text-text-muted">
              <FormattedMessage id="quiz.wordTest.turn" values={{ turn: Math.max(turn, 1), total: MAX_TURNS }} />
            </p>
            <div className="flex gap-2.5">
              {/* 16px text: iOS zooms the page into anything smaller. */}
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) send(); }}
                placeholder={intl.formatMessage({ id: 'quiz.wordTest.typeAnswer' })}
                aria-label={intl.formatMessage({ id: 'quiz.wordTest.typeAnswer' })}
                className="flex-1 min-w-0 h-12 bg-bg-card border-2 border-border rounded-2xl px-3.5 text-base text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-purple"
              />
              <button
                onClick={send}
                disabled={!input.trim() || loading}
                aria-label={intl.formatMessage({ id: 'quiz.wordTest.send' })}
                className="btn-3d w-12 h-12 shrink-0 bg-accent-purple text-bg-primary flex items-center justify-center"
              >
                <Icon icon="lucide:send" className="text-lg" />
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

// ─── The panel ───────────────────────────────────────────────────────

const MODES: { id: Mode; labelId: string; icon: string }[] = [
  { id: 'sample', labelId: 'quiz.wordTest.conversations', icon: 'lucide:messages-square' },
  { id: 'chat',   labelId: 'quiz.wordTest.practice',      icon: 'lucide:pencil-line' },
];

// Matches RevealedView's `lg:` — where its second column, the panel's home, appears.
const SIDE_QUERY = '(min-width: 1024px)';

/** How much of the window's foot the on-screen keyboard covers, in px. */
function useKeyboardInset(on: boolean): number {
  const [inset, setInset] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!on || !vv) return;
    const measure = () => setInset(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)));
    measure();
    vv.addEventListener('resize', measure);
    vv.addEventListener('scroll', measure);
    return () => { vv.removeEventListener('resize', measure); vv.removeEventListener('scroll', measure); setInset(0); };
  }, [on]);
  return inset;
}

/**
 * "Learn with AI" for the word on screen, opened from the card's action bar:
 * a sheet over the card on a phone, a panel beside it where there's a second
 * column. The AI is only called once the learner opens it, and a tab once
 * visited stays mounted — closing the panel or looking at the other tab costs
 * neither the conversation nor a second call.
 */
export function WordTest({ wordData, open, onClose }: {
  wordData: VocabularyWord;
  open: boolean;
  onClose: () => void;
}) {
  const intl = useIntl();
  const [mode, setMode] = useState<Mode>('sample');
  const [visited, setVisited] = useState<Mode[]>([]);
  const [side, setSide] = useState(() => window.matchMedia(SIDE_QUERY).matches);
  const panelRef = useRef<HTMLElement>(null);
  const sheetOpen = open && !side;
  const keyboard = useKeyboardInset(sheetOpen);

  if (open && !visited.includes(mode)) setVisited([...visited, mode]);

  useEffect(() => {
    const mq = window.matchMedia(SIDE_QUERY);
    const onChange = () => setSide(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [sheetOpen]);

  if (!visited.length) return null;

  const panel = (
    <section
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-modal={!side}
      aria-label={intl.formatMessage({ id: 'quiz.wordTest.title' })}
      className={`flex flex-col overflow-hidden bg-bg-card outline-none ${side
        ? 'h-[min(38rem,calc(100dvh-7rem))] rounded-3xl border-2 border-accent-purple/40 animate-fade-in'
        : 'absolute inset-x-0 bottom-0 mx-auto w-full max-w-lg h-[min(38rem,85dvh)] rounded-t-3xl pb-[env(safe-area-inset-bottom)] animate-sheet-up'
      }`}
      style={keyboard ? { bottom: keyboard, maxHeight: `calc(100dvh - ${keyboard}px - 1rem)`, paddingBottom: 0 } : undefined}
    >
      <div className="flex items-center gap-3 pl-5 pr-4 pt-4 pb-3">
        <span className="w-10 h-10 rounded-xl bg-accent-purple/15 text-accent-purple flex items-center justify-center shrink-0">
          <Icon icon="lucide:sparkles" className="text-xl" />
        </span>
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-display font-extrabold leading-tight text-text-primary"><FormattedMessage id="quiz.wordTest.title" /></h3>
          <p className="text-sm text-text-secondary truncate">
            <FormattedMessage id="quiz.wordTest.using" values={{ word: wordData.headword || wordData.word }} />
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label={intl.formatMessage({ id: 'quiz.wordTest.close' })}
          className="w-11 h-11 rounded-xl bg-bg-tertiary text-text-secondary hover:text-text-primary flex items-center justify-center shrink-0 transition-colors"
        >
          <Icon icon="lucide:x" className="text-xl" />
        </button>
      </div>

      <div role="tablist" className="mx-4 p-1 rounded-2xl bg-bg-tertiary flex gap-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => setMode(m.id)}
            className={`flex-1 min-w-0 h-11 px-2 rounded-xl flex items-center justify-center gap-2 text-sm font-bold transition-colors ${
              mode === m.id ? 'bg-bg-card text-accent-purple shadow-sm' : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Icon icon={m.icon} className="text-base shrink-0" />
            <span className="truncate"><FormattedMessage id={m.labelId} /></span>
          </button>
        ))}
      </div>

      {MODES.filter((m) => visited.includes(m.id)).map(({ id }) => (
        <div key={id} role="tabpanel" className={`flex-1 min-h-0 flex-col ${mode === id ? 'flex' : 'hidden'}`}>
          {id === 'sample'
            ? <WordDialogue wordData={wordData} active={open && mode === id} onTry={() => setMode('chat')} />
            : <ChatMode wordData={wordData} active={open && mode === id} sheet={!side} />}
        </div>
      ))}
    </section>
  );

  if (side) return <div className={open ? '' : 'hidden'}>{panel}</div>;
  // Out of the card's tree: a transformed ancestor would trap `fixed`.
  return createPortal(
    <div className={`fixed inset-0 z-[60] ${open ? '' : 'hidden'}`}>
      <div className="absolute inset-0 bg-black/50 animate-fade-in" onClick={onClose} />
      {panel}
    </div>,
    document.body,
  );
}
