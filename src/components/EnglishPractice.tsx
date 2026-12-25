import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { chatTitle, useEnglishChat, type ChatMessage } from '../hooks/useEnglishChat';
import { subjectOf, useEnglishConversations, type EnglishConversation } from '../hooks/useEnglishConversations';
import { useFabStore } from '../hooks/useFabStore';
import { oldFixes } from '../hooks/useLearnings';
import { keepFixes } from '../hooks/useMistakes';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { mistakesIn, type ChatFix } from '../lib/chatFixes';
import { safeLocalStorage } from '../lib/safeStorage';
import { MISTAKES_PRACTICE_PATH } from '../lib/speakingRoutes';
import { preloadTts, speakText, stopSpeaking } from '../lib/tts';
import { Playback } from './AnswerRecorder';
import { ReadAloud } from './ReadAloud';
import { IpaText, IpaToggle } from './IpaText';
import { ANSWER_SILENCE } from './scriptPractice';

// The AI chat: a conversation out loud. You talk and stop talking, and it's
// sent; the reply is read to you, and the mic opens for your next turn. What
// you could have said better shows under your own words, never in the AI's, so
// the talk isn't interrupted; the recap gathers it all.

const MAX_MS = 2 * 60_000;
const ROUND = 'w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer';
const PRIMARY = 'h-12 px-6 rounded-full flex items-center justify-center gap-2 text-sm font-bold whitespace-nowrap bg-accent-cyan text-bg-primary hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-default';

function IconButton({ icon, labelId, onClick, on, className = '' }: { icon: string; labelId: string; onClick: () => void; on?: boolean; className?: string }) {
  const label = useIntl().formatMessage({ id: labelId });
  return <button onClick={onClick} aria-label={label} title={label} aria-pressed={on} className={`${ROUND} ${className}`}><Icon icon={icon} width={18} /></button>;
}

/* ─── What to say better ─────────────────────────────────────── */

function Fix({ fix, open = false }: { fix: ChatFix; open?: boolean }) {
  const [shown, setShown] = useState(open);
  return (
    <button onClick={() => setShown((v) => !v)} disabled={open || !fix.why} aria-expanded={shown} className="block w-full text-left text-[13px] leading-snug cursor-pointer disabled:cursor-default">
      {fix.said && <><del className="text-text-muted decoration-accent-red/60">{fix.said}</del> <Icon icon="lucide:arrow-right" width={11} className="inline text-text-muted" aria-hidden /> </>}
      <ins className={`font-semibold no-underline ${fix.kind === 'grammar' ? 'text-accent-green' : 'text-accent-cyan'}`}>{fix.better}</ins>
      {shown && fix.why && <span className="block mt-0.5 text-xs text-text-muted">{fix.why}</span>}
    </button>
  );
}

const spoken = (fixes: ChatFix[] | undefined) => (fixes ?? []).filter((f) => f.kind !== 'tip');

function Bubble({ message, audio }: { message: ChatMessage; audio?: string }) {
  const intl = useIntl();
  if (message.role === 'assistant') {
    return (
      <div className="flex items-end gap-1.5 max-w-[88%]">
        <p className="rounded-2xl rounded-bl-md bg-bg-tertiary px-4 py-2.5 text-[15px] leading-relaxed text-text-primary whitespace-pre-wrap"><IpaText text={message.content} /></p>
        <ReadAloud text={message.content} />
      </div>
    );
  }
  const fixes = spoken(message.fixes);
  return (
    <div className="ml-auto max-w-[88%] flex flex-col items-end gap-1.5">
      <p className="rounded-2xl rounded-br-md bg-accent-cyan/12 px-4 py-2.5 text-[15px] leading-relaxed text-text-primary whitespace-pre-wrap"><IpaText text={message.content} /></p>
      {fixes.length > 0 && (
        <div className="rounded-xl border border-border bg-bg-card px-3 py-2 space-y-1.5 animate-fade-in">
          {fixes.map((f) => <Fix key={`${f.said}>${f.better}`} fix={f} />)}
        </div>
      )}
      {(audio || message.fixes?.length === 0) && (
        <div className="flex items-center gap-2">
          {message.fixes?.length === 0 && <Icon icon="lucide:circle-check" width={15} className="text-accent-green" aria-label={intl.formatMessage({ id: 'practice.noMistakes' })} />}
          {audio && <Playback url={audio} />}
        </div>
      )}
    </div>
  );
}

/* ─── The recap ──────────────────────────────────────────────── */

function Recap({ messages, id, onLeave }: { messages: ChatMessage[]; id: string; onLeave: () => void }) {
  const answers = messages.filter((m) => m.role === 'user');
  const kept = answers.flatMap((m) => m.fixes ?? []);
  const all = [...new Map((kept.length ? kept : oldFixes(id)).map((f) => [`${f.said}>${f.better}`, f])).values()];
  const better = spoken(all);
  const tips = all.filter((f) => f.kind === 'tip');
  return (
    <div className="animate-fade-in">
      <div className="py-4 text-center">
        <Icon icon="lucide:circle-check" width={36} className="mx-auto text-accent-green" />
        <h3 className="mt-2 text-lg font-extrabold text-text-primary"><FormattedMessage id="practice.answers" values={{ count: answers.length }} /></h3>
        {!better.length && <p className="mt-1 text-sm text-text-muted"><FormattedMessage id="practice.noMistakes" /></p>}
      </div>
      {better.length > 0 && (
        <section className="mt-2">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className="text-xs font-bold text-accent-orange"><FormattedMessage id="speaking.scoreFixes" /></h4>
            {mistakesIn(kept).length > 0 && (
              <Link to={MISTAKES_PRACTICE_PATH} state={{ newest: true }} onClick={onLeave} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-accent-orange/10 text-accent-orange hover:bg-accent-orange/20 transition-colors">
                <Icon icon="lucide:mic" width={13} /> <FormattedMessage id="speaking.mistakesPractice" />
              </Link>
            )}
          </div>
          <div className="divide-y divide-border">{better.map((f) => <div key={`${f.said}>${f.better}`} className="py-2.5"><Fix fix={f} open /></div>)}</div>
        </section>
      )}
      {tips.length > 0 && (
        <section className="mt-5">
          <h4 className="mb-1 text-xs font-bold text-accent-cyan"><FormattedMessage id="practice.tips" /></h4>
          <div className="divide-y divide-border">{tips.map((f) => <div key={f.better} className="py-2.5"><Fix fix={f} open /></div>)}</div>
        </section>
      )}
    </div>
  );
}

/* ─── The drawer ─────────────────────────────────────────────── */

const READ_KEY = 'voca.aiChat.readReplies';
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function EnglishPractice() {
  const intl = useIntl();
  const open = useFabStore((s) => s.open);
  const close = useFabStore((s) => s.close);
  const { user } = useAuth();
  const { messages, subject, isLoading, error, start, load, send, retry, stop } = useEnglishChat();
  const { conversations, keep, remove } = useEnglishConversations();

  const [view, setView] = useState<'chat' | 'recap' | 'past'>('chat');
  const [chatId, setChatId] = useState(newId);
  const [readReplies, setReadReplies] = useState(() => safeLocalStorage.getItem(READ_KEY) !== '0');
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  /** Your own recordings, by message; gone with the chat. */
  const [takes, setTakes] = useState<Record<number, string>>({});

  const answer = useCallback(async (text: string) => {
    const fixes = await send(text);
    if (fixes?.length) keepFixes(user?.id ?? '', mistakesIn(fixes));
  }, [send, user]);
  const again = async () => {
    const fixes = await retry();
    if (fixes?.length) keepFixes(user?.id ?? '', mistakesIn(fixes));
  };

  /* Talking */
  const take = useRef<Blob | null>(null);
  const dropped = useRef(false);
  // The last turn was spoken, so the next one will be: open the mic for it.
  const talking = useRef(false);
  // Anything the learner does meanwhile moves this on, and a reading that ends
  // after that (cut short, some voices still say they ended) opens nothing.
  const turn = useRef(0);
  const rec = useVoiceRecorder({
    maxMs: MAX_MS,
    stopOnSilence: ANSWER_SILENCE,
    onAudio: (blob) => { take.current = blob; },
    onTranscript: (text) => {
      const said = text.trim();
      if (dropped.current || !said) { talking.current = false; return; }
      talking.current = true;
      if (take.current) {
        const url = URL.createObjectURL(take.current);
        setTakes((t) => ({ ...t, [messages.length]: url }));
      }
      void answer(said);
    },
  });
  const { start: record, stop: endTake, phase } = rec;
  const recording = phase === 'recording';
  const noMic = phase === 'denied' || phase === 'unsupported';
  const byHand = typing || noMic;
  const talk = useCallback(() => { turn.current++; dropped.current = false; take.current = null; void record(); }, [record]);
  const drop = useCallback(() => { dropped.current = true; talking.current = false; endTake(); }, [endTake]);
  // Closed, or gone elsewhere in the drawer, while the mic was open or opening.
  useEffect(() => { if (recording && (!open || view !== 'chat')) drop(); }, [recording, open, view, drop]);

  /* Hearing the reply, then your turn */
  const heard = useRef(0);
  const state = useRef({ open, view, byHand, talk });
  useEffect(() => { state.current = { open, view, byHand, talk }; });
  useEffect(() => {
    if (!open || isLoading || messages.length <= heard.current) return;
    const last = messages[messages.length - 1];
    heard.current = messages.length;
    if (last.role !== 'assistant') return;
    const mine = ++turn.current;
    const yourTurn = () => {
      const now = state.current;
      if (turn.current === mine && talking.current && now.open && now.view === 'chat' && !now.byHand) now.talk();
    };
    if (!readReplies) { yourTurn(); return; }
    // A beat later: the new bubble's own ReadAloud button stops all speech as it mounts.
    setTimeout(() => {
      if (turn.current === mine && state.current.open) void speakText(last.content, { onEnd: yourTurn }).catch(yourTurn);
    }, 150);
  }, [messages, isLoading, open, readReplies]);

  /* Starting, saving, leaving */
  const fresh = useCallback(() => {
    turn.current++;
    stopSpeaking();
    talking.current = false;
    heard.current = 0;
    setTakes((t) => { Object.values(t).forEach((url) => URL.revokeObjectURL(url)); return {}; });
    setInput('');
    setView('chat');
  }, []);
  useEffect(() => useFabStore.subscribe(({ seed, takeSeed }) => {
    if (!seed) return;
    takeSeed();
    fresh();
    setChatId(newId());
    start(seed);
  }), [fresh, start]);
  const openPast = (c: EnglishConversation) => {
    fresh();
    heard.current = c.messages.length;
    setChatId(c.id);
    load(subjectOf(c), c.messages);
  };
  const restart = () => { if (subject) { fresh(); setChatId(newId()); start(subject); } };

  const answers = messages.filter((m) => m.role === 'user').length;
  useEffect(() => {
    if (subject && !isLoading && answers && messages[messages.length - 1].role === 'assistant') keep(chatId, subject, messages);
  }, [messages, isLoading, answers, subject, chatId, keep]);

  const leave = useCallback(() => { turn.current++; stopSpeaking(); stop(); close(); }, [stop, close]);
  useEffect(() => {
    if (!open) return;
    preloadTts();
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); };
  }, [open, leave]);

  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { if (view === 'chat') end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages, isLoading, view, recording, rec.live, error]);

  const submit = () => {
    const text = input.trim();
    if (!text || isLoading) return;
    stopSpeaking();
    talking.current = false;
    setInput('');
    void answer(text);
  };
  const toggleRead = () => {
    if (readReplies) { turn.current++; stopSpeaking(); }
    safeLocalStorage.setItem(READ_KEY, readReplies ? '0' : '1');
    setReadReplies(!readReplies);
  };

  const show = (v: typeof view) => { turn.current++; stopSpeaking(); talking.current = false; setView(v); };
  const title = view === 'past' ? intl.formatMessage({ id: 'practice.past' }) : subject ? chatTitle(subject) : '';
  const topic = view !== 'past' && subject?.label && subject.label !== title ? subject.label : null;

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={leave} />}
      <aside
        inert={!open}
        role="dialog"
        aria-label={title}
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-bg-secondary sm:border-l border-border flex flex-col transition-transform duration-300 ease-in-out ${open ? '' : 'translate-x-full'}`}
      >
        <header className="flex items-start gap-1 pl-5 pr-2 py-3 border-b border-border shrink-0">
          {view !== 'chat' && messages.length > 0 && <IconButton icon="lucide:arrow-left" labelId="practice.back" onClick={() => show('chat')} className="-ml-3" />}
          <div className="flex-1 min-w-0 min-h-10 flex flex-col justify-center">
            {topic && <p className="text-xs font-semibold text-text-muted truncate">{topic}</p>}
            <h2 className="text-base font-extrabold text-text-primary leading-snug">{title}</h2>
          </div>
          {view === 'chat' && <IpaToggle accents={false} className="mt-1" />}
          {view === 'chat' && <IconButton icon={readReplies ? 'lucide:volume-2' : 'lucide:volume-x'} labelId={readReplies ? 'practice.readOff' : 'practice.readOn'} on={readReplies} onClick={toggleRead} />}
          {view === 'chat' && conversations.length > 0 && <IconButton icon="lucide:history" labelId="practice.past" onClick={() => show('past')} />}
          <IconButton icon="lucide:x" labelId="practice.close" onClick={leave} />
        </header>

        {/* A tap in here is someone listening again or reading a fix, not waiting to talk. */}
        <div onClickCapture={() => { turn.current++; }} className="flex-1 overflow-y-auto p-5 [scrollbar-width:thin]">
          {view === 'past' && (
            <ul className="-mx-2">
              {conversations.map((c) => (
                <li key={c.id} className="flex items-center gap-1 rounded-xl hover:bg-bg-hover/60 transition-colors">
                  <button onClick={() => openPast(c)} className="flex-1 min-w-0 px-3 py-2.5 text-left cursor-pointer">
                    <span className="block text-sm font-semibold text-text-primary leading-snug">{chatTitle(subjectOf(c))}</span>
                    <span className="block mt-0.5 text-xs text-text-muted">{intl.formatDate(c.updatedAt, { day: 'numeric', month: 'short' })}</span>
                  </button>
                  <IconButton icon="lucide:trash-2" labelId="practice.deleteConversation" onClick={() => remove(c.id)} className="scale-90 hover:text-accent-red" />
                </li>
              ))}
            </ul>
          )}
          {view === 'recap' && <Recap messages={messages} id={chatId} onLeave={leave} />}
          {view === 'chat' && (
            <div className="space-y-4">
              {messages.map((m, i) => <Bubble key={i} message={m} audio={takes[i]} />)}
              {recording && (
                <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md border border-dashed border-accent-cyan/50 px-4 py-2.5 text-[15px] leading-relaxed text-text-secondary">{rec.live || '…'}</p>
              )}
              {isLoading && (
                <div role="status" aria-label={intl.formatMessage({ id: 'practice.replying' })} className="w-fit rounded-2xl rounded-bl-md bg-bg-tertiary px-4 py-4 flex gap-1">
                  {['[animation-delay:0ms]', '[animation-delay:150ms]', '[animation-delay:300ms]'].map((d) => <span key={d} className={`w-2 h-2 rounded-full bg-text-muted animate-bounce ${d}`} />)}
                </div>
              )}
              {error && (
                <div role="alert" className="flex items-center gap-3 rounded-xl bg-accent-red/8 px-4 py-3 text-sm text-accent-red">
                  <span className="flex-1">{error}</span>
                  <button onClick={() => void again()} className="shrink-0 font-bold underline underline-offset-2 cursor-pointer"><FormattedMessage id="practice.tryAgain" /></button>
                </div>
              )}
              <div ref={end} />
            </div>
          )}
        </div>

        {view === 'recap' && (
          <footer className="p-4 border-t border-border shrink-0 flex items-center gap-2">
            <button onClick={restart} className="h-12 px-5 rounded-full text-sm font-bold text-text-primary bg-bg-tertiary hover:bg-bg-hover transition-colors cursor-pointer"><FormattedMessage id="practice.startOver" /></button>
            <button onClick={() => show('chat')} className={`${PRIMARY} flex-1`}><FormattedMessage id="practice.keepTalking" /></button>
          </footer>
        )}

        {view === 'chat' && (
          <footer className="p-4 border-t border-border shrink-0">
            {noMic && <p className="mb-2 text-xs text-text-muted"><FormattedMessage id="practice.noMic" /></p>}
            {byHand ? (
              <div className="flex items-end gap-2">
                {!noMic && <IconButton icon="lucide:mic" labelId="practice.speak" onClick={() => { setTyping(false); if (!isLoading && !error) talk(); }} className="h-12" />}
                <textarea
                  autoFocus={typing}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
                  placeholder={intl.formatMessage({ id: 'practice.inputPlaceholder' })}
                  rows={1}
                  className="flex-1 min-w-0 min-h-12 max-h-40 [field-sizing:content] rounded-2xl border border-border bg-bg-card px-4 py-3 text-[15px] text-text-primary resize-none outline-none focus:border-accent-cyan/60 placeholder:text-text-muted"
                />
                <button onClick={submit} disabled={!input.trim() || isLoading} aria-label={intl.formatMessage({ id: 'practice.send' })} className={`${PRIMARY} w-12 !px-0 shrink-0`}><Icon icon="lucide:arrow-up" width={20} /></button>
              </div>
            ) : (
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                {recording
                  ? <IconButton icon="lucide:trash-2" labelId="practice.discard" onClick={drop} />
                  : <IconButton icon="lucide:keyboard" labelId="practice.type" onClick={() => setTyping(true)} />}
                <button
                  onClick={recording ? endTake : talk}
                  disabled={isLoading || phase === 'requesting' || phase === 'thinking' || !messages.length || !!error}
                  // The ring grows with your voice, so you can see it's listening.
                  style={recording ? { boxShadow: `0 0 0 ${Math.round(3 + rec.level * 12)}px color-mix(in srgb, var(--color-accent-cyan) 25%, transparent)` } : undefined}
                  className={`${PRIMARY} min-w-40 transition-shadow duration-100`}
                >
                  <Icon icon={recording ? 'lucide:arrow-up' : phase === 'thinking' || phase === 'requesting' ? 'lucide:loader-circle' : 'lucide:mic'} width={19} className={phase === 'thinking' || phase === 'requesting' ? 'animate-spin' : ''} />
                  <FormattedMessage id={recording ? 'practice.send' : 'practice.speak'} />
                </button>
                {answers > 0 && !recording && (
                  <button onClick={() => show('recap')} disabled={isLoading} className="justify-self-end h-10 px-3 rounded-full text-sm font-bold text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer disabled:opacity-50"><FormattedMessage id="practice.finish" /></button>
                )}
              </div>
            )}
          </footer>
        )}
      </aside>
    </>
  );
}
