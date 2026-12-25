import { useState, useMemo, useCallback, useEffect } from 'react';
import { Icon } from '@iconify/react';
import toast from 'react-hot-toast';
import { FormattedMessage, useIntl } from 'react-intl';
import { dialogues, dialogueTopics, type Dialogue } from '../data/englishDialogues';
import { useSpeakingProgress, isPracticed } from '../hooks/useSpeakingProgress';
import { CONV_VOICE_A, CONV_VOICE_B } from '../lib/tts';
import { PracticeButton } from './PracticeButton';
import { PlayerBar, PracticeDock, Transcript, YourTurnBar, PhraseChips, TurnLogLayout, InlineTurnSummary, useTurnLog, useShadowing, useHandsFree, useShowLines } from './scriptPractice';
import { useScriptPlayer, type Mode, type Speaker } from '../hooks/useScriptPlayer';
import { finishPlanTask } from '../hooks/useCourse';
import { IpaToggle } from './IpaText';
import { PracticeList } from './PracticeList';
import { useOpenScript } from '../hooks/useOpenScript';

// "Daily Dialogue" — short scripted exchanges, read like a chat. A list of
// dialogues (sidebar on desktop, its own screen on mobile) beside one open
// dialogue, which can be listened to or role-played (`scriptPractice`).
// Progress shares `useSpeakingProgress` with Short Conversation — dialogue ids
// (`dlg-*`) can't collide with question ids (`sp-*`).

type Level = Dialogue['level'];

const VOICE: Record<Speaker, string> = { a: CONV_VOICE_A, b: CONV_VOICE_B };
const TONES = { a: 'green', b: 'cyan' } as const;

const TOPIC_ICON: Record<(typeof dialogueTopics)[number], string> = {
  'Café & Restaurant': 'lucide:coffee',
  'Travel & Transport': 'lucide:plane',
  'Shopping': 'lucide:shopping-bag',
  'Workplace': 'lucide:briefcase',
  'Health': 'lucide:heart-pulse',
  'Making Friends': 'lucide:heart-handshake',
  'Phone & Service': 'lucide:phone',
  'Home & Neighbours': 'lucide:house',
  'Money & Banking': 'lucide:wallet',
  'Hobbies & Free Time': 'lucide:bike',
};
const topicIcon = (t: string) => TOPIC_ICON[t as keyof typeof TOPIC_ICON] ?? 'lucide:message-circle';

// Spelled out in full — Tailwind only keeps classes it finds as whole strings.
const LEVEL_CLASS: Record<Level, string> = {
  Easy: 'text-accent-green bg-accent-green/10 border-accent-green/20',
  Medium: 'text-accent-orange bg-accent-orange/10 border-accent-orange/20',
};
const LEVEL_LABEL: Record<Level, string> = {
  Easy: 'conversation.levelEasy',
  Medium: 'conversation.levelMedium',
};

/* ─── The open dialogue ──────────────────────────────────────── */
function DialogueView({ dialogue, isOpen, onOpen, onBack, onNext, onPlaying }: {
  dialogue: Dialogue;
  /** It's the one in the address, not just what fills the pane beside the list. */
  isOpen: boolean;
  /** A run is starting: give this dialogue the address, so Back returns to the list. */
  onOpen: () => void;
  onBack: () => void;
  onNext: () => void;
  /** A run is going, or its takes are up beside the script: the list makes way for them. */
  onPlaying: (playing: boolean) => void;
}) {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions[dialogue.id]);
  const { markPracticed, clearPracticed } = useSpeakingProgress();
  const done = isPracticed(progress);
  const [mode, setMode] = useState<Mode>('b');
  // Per dialogue — the parent keys this view by id, so switching resets it.
  const [revealed, setRevealed] = useState<Set<number>>(new Set());

  // Memoised: the player stops whenever its lines change identity.
  const lines = useMemo(() => dialogue.lines.map((l) => ({ ...l, voice: VOICE[l.speaker] })), [dialogue]);

  // Each of the learner's turns this run — a drawer as it goes, a summary at its end.
  const log = useTurnLog();
  const { fresh: freshRun, record, finish: endRun } = log;
  const [handsFree, setHandsFree] = useHandsFree();

  const finish = useCallback(() => {
    if (mode === 'listen') return;
    endRun();
    markPracticed(dialogue.id);
    toast.success(intl.formatMessage({ id: 'conversation.rolePlayComplete' }));
    finishPlanTask('dialogue');
  }, [mode, dialogue.id, markPracticed, intl, endRun]);

  const [shadow, setShadow] = useShadowing();
  const [showLines, setShowLines] = useShowLines();
  const player = useScriptPlayer(lines, mode === 'listen' ? null : mode, finish, shadow);

  const spread = player.running || (!log.hidden && log.results.size > 0);
  useEffect(() => { onPlaying(spread); }, [spread, onPlaying]);
  // Back to the list, by our button or the browser's, ends the run and puts its
  // takes away. Runs only when `isOpen` flips: Play starts the run a beat before
  // the address catches up, and stopping in between would end it at once.
  const { stop } = player;
  const { hide } = log;
  useEffect(() => { if (!isOpen) { stop(); hide(); } }, [isOpen, stop, hide]);

  const reveal = (i: number) => setRevealed((prev) => new Set(prev).add(i));
  const continueTurn = () => { reveal(player.index); player.resume(); };

  const pickMode = (m: Mode) => { setMode(m); setRevealed(new Set()); freshRun(); };

  const replay = () => { freshRun(); setRevealed(new Set()); void player.playFrom(0); };

  return (
    <article className="min-w-0">
      <TurnLogLayout log={log} active={mode !== 'listen' && player.running} lines={lines} matchScript={true} onReplay={replay}>
      <button
        onClick={() => { stop(); hide(); onBack(); }}
        className={`${spread ? 'flex' : 'flex lg:hidden'} items-center gap-1.5 mb-3 text-sm font-semibold text-text-muted hover:text-text-primary cursor-pointer`}
      >
        <Icon icon="lucide:arrow-left" width={16} /> <FormattedMessage id="conversation.allDialogues" />
      </button>

      {/* Header */}
      <header className="rounded-xl border border-border bg-bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
          <span className="flex items-center gap-1 font-semibold text-text-secondary">
            <Icon icon={topicIcon(dialogue.topic)} width={13} /> {dialogue.topic}
          </span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded border ${LEVEL_CLASS[dialogue.level]}`}><FormattedMessage id={LEVEL_LABEL[dialogue.level]} /></span>
          {done && <span className="flex items-center gap-1 font-semibold text-accent-green"><Icon icon="lucide:check" width={12} /> <FormattedMessage id="speaking.practiced" /></span>}
          <IpaToggle className="ml-auto -my-2" />
        </div>
        <h2 className="mt-2 text-xl font-extrabold text-text-primary leading-tight">{dialogue.title}</h2>
      </header>

      <Transcript
        lines={lines}
        names={dialogue.speakers}
        tones={TONES}
        mode={mode}
        player={player}
        revealed={revealed}
        showAll={shadow || showLines}
        onReveal={(i) => (player.status === 'waiting' && player.index === i ? continueTurn() : reveal(i))}
      />

      <InlineTurnSummary log={log} lines={lines} matchScript={true} onReplay={replay} />

      {(dialogue.usefulPhrases?.length || dialogue.notes?.length) ? (
        <section className="mt-4 rounded-xl border border-border bg-bg-card p-4 flex items-start gap-2.5" aria-label={intl.formatMessage({ id: 'conversation.usefulPhrases' })}>
          <Icon icon="lucide:lightbulb" width={16} className="mt-1 shrink-0 text-accent-yellow" />
          <div className="min-w-0 space-y-2.5">
            {!!dialogue.usefulPhrases?.length && <PhraseChips phrases={dialogue.usefulPhrases} voice={CONV_VOICE_A} />}
            {dialogue.notes?.map((note) => <p key={note} className="text-xs text-text-secondary leading-relaxed">{note}</p>)}
          </div>
        </section>
      ) : null}

      <div className="mt-4 flex justify-end">
        <button
          onClick={onNext}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-text-secondary bg-bg-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
        >
          <FormattedMessage id="conversation.nextDialogue" /> <Icon icon="lucide:arrow-right" width={14} />
        </button>
      </div>

      {/* Your turn and the cast, docked at the foot of the script. */}
      <PracticeDock>
        {player.status === 'waiting' && (
          <YourTurnBar
            key={player.index}
            title={intl.formatMessage({ id: 'conversation.yourTurn' })}
            hint={shadow
              ? intl.formatMessage({ id: 'speaking.shadowHint' })
              : intl.formatMessage({ id: 'conversation.sayLineHint' })}
            onContinue={continueTurn}
            say={lines[player.index]?.text}
            continueLabel={shadow ? intl.formatMessage({ id: 'speaking.shadowContinue' }) : undefined}
            onAnswered={() => reveal(player.index)}
            scripted
            handsFree={handsFree}
            onResult={(r) => record(player.index, r)}
            resultInDrawer={!log.hidden}
          />
        )}
        <PlayerBar
          names={dialogue.speakers}
          roles={['a', 'b']}
          mode={mode}
          onMode={pickMode}
          player={player}
          total={lines.length}
          shadow={shadow}
          onShadow={setShadow}
          showLines={showLines}
          onShowLines={setShowLines}
          handsFree={handsFree}
          onHandsFree={setHandsFree}
          onStart={() => { freshRun(); onOpen(); }}
          practiced={done}
          onPracticed={(on) => (on ? markPracticed(dialogue.id) : clearPracticed(dialogue.id))}
          extra={
            <PracticeButton
              topic={`${dialogue.topic} — ${dialogue.title}`}
              focus={`Role-play this situation with me: ${dialogue.situation} You are the ${dialogue.speakers.a.toLowerCase()}, I am the ${dialogue.speakers.b.toLowerCase()}. Start the conversation.`}
              label={intl.formatMessage({ id: 'conversation.rolePlayWithAi' })}
              onStart={() => markPracticed(dialogue.id)}
            />
          }
        />
      </PracticeDock>
      </TurnLogLayout>
    </article>
  );
}

/* ─── The tab ────────────────────────────────────────────────── */
/**
 * A list beside the open dialogue, so one can be picked and read straight away.
 * While one plays, or its takes are up, the list makes way. The open one is in
 * the address (`useOpenScript`), so Back always leads to the list.
 */
export function DailyDialogueTab() {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);
  const [level, setLevel] = useState<Level | 'all'>('all');
  const [topic, setTopic] = useState<string>('all');
  // Mobile shows the list or the open dialogue, not both; desktop shows both.
  const { activeId, isOpen, open, close } = useOpenScript('dialogue', dialogues);
  const [playing, setPlaying] = useState(false);
  const active = dialogues.find((d) => d.id === activeId) ?? dialogues[0];

  const visible = useMemo(
    () => dialogues.filter((d) => (level === 'all' || d.level === level) && (topic === 'all' || d.topic === topic)),
    [level, topic],
  );
  const groups = dialogueTopics
    .map((t) => ({ key: t, heading: topic === 'all' && t, items: visible.filter((d) => d.topic === t).map((d) => ({ id: d.id, title: d.title })) }))
    .filter((g) => g.items.length > 0);
  const practiced = visible.filter((d) => isPracticed(progress[d.id])).length;

  const select = useCallback((id: string) => {
    open(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [open]);

  /** The next dialogue in list order, preferring ones not yet practiced. */
  const next = useCallback(() => {
    const pool = visible.length ? visible : dialogues;
    const at = pool.findIndex((d) => d.id === active.id);
    const ordered = [...pool.slice(at + 1), ...pool.slice(0, Math.max(at, 0))];
    const pick = ordered.find((d) => !isPracticed(progress[d.id])) ?? ordered[0];
    if (pick) select(pick.id);
  }, [visible, active, progress, select]);

  /** Any dialogue in the list but the open one — a new one while there are any. */
  const pickRandom = () => {
    const others = visible.filter((d) => d.id !== activeId);
    const fresh = others.filter((d) => !isPracticed(progress[d.id]));
    const from = fresh.length ? fresh : others;
    if (from.length) select(from[Math.floor(Math.random() * from.length)].id);
  };

  return (
    <div className={playing ? '' : 'lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6'}>
      <aside className={`${isOpen ? 'hidden' : ''} ${playing ? 'lg:hidden' : 'lg:flex'} lg:flex-col lg:sticky lg:top-[calc(4.75rem+env(safe-area-inset-top))] lg:self-start lg:h-[calc(100vh-6rem)]`}>
        <div className="space-y-2.5">
          <div className="flex gap-1 p-1 rounded-xl bg-bg-tertiary" role="group" aria-label={intl.formatMessage({ id: 'conversation.level' })}>
            {(['all', 'Easy', 'Medium'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLevel(l)}
                aria-pressed={level === l}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  level === l ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
                }`}
              >
                <FormattedMessage id={l === 'all' ? 'conversation.statusAll' : LEVEL_LABEL[l]} />
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label={intl.formatMessage({ id: 'speaking.topic' })}
              className="select-field flex-1 min-w-0 pl-3 py-2 rounded-xl border border-border bg-bg-card text-[13px] text-text-primary outline-none focus:border-accent-cyan/50 cursor-pointer"
            >
              <option value="all">{intl.formatMessage({ id: 'conversation.allTopics' })}</option>
              {dialogueTopics.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <button
              onClick={pickRandom}
              title={intl.formatMessage({ id: 'speaking.ieltsRandomHint' })}
              className="flex items-center gap-1.5 px-3 rounded-xl border border-border bg-bg-card text-[13px] font-semibold text-text-secondary hover:text-accent-cyan hover:border-accent-cyan/50 transition-colors cursor-pointer"
            >
              <Icon icon="lucide:shuffle" width={14} /> <FormattedMessage id="conversation.random" />
            </button>
          </div>
          <p className="px-1 pb-3 mb-2 border-b border-border text-xs text-text-muted tabular-nums">
            <FormattedMessage id="speaking.ieltsPracticedOf" values={{ done: practiced, total: visible.length }} />
          </p>
        </div>

        <PracticeList groups={groups} activeId={activeId} onSelect={select} />
      </aside>

      {/* Same place in the tree either way, so pressing Play widens this view
          rather than remounting it — the run that Play started carries on. */}
      <section className={`${isOpen ? '' : 'hidden lg:block'} min-w-0`}>
        <DialogueView
          key={active.id}
          dialogue={active}
          isOpen={isOpen}
          onOpen={() => open(active.id)}
          onBack={close}
          onNext={next}
          onPlaying={setPlaying}
        />
      </section>
    </div>
  );
}
