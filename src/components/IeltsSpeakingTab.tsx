import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import toast from 'react-hot-toast';
import { FormattedMessage, useIntl } from 'react-intl';
import { ieltsConversations, ieltsTopics, type IeltsConversation } from '../data/englishIelts';
import { useSpeakingProgress, isPracticed } from '../hooks/useSpeakingProgress';
import { PlayerBar, PracticeDock, Transcript, YourTurnBar, PhraseChips, TurnLogLayout, InlineTurnSummary, useTurnLog, useShadowing, useHandsFree, useShowLines, ANSWER_SILENCE } from './scriptPractice';
import { LastSpeakingScore, ShadowedRun, SpeakingScorePanel } from './IeltsSpeakingScore';
import { useIeltsSpeakingScore } from '../hooks/useIeltsSpeakingScore';
import { spokenRun } from '../lib/ieltsSpeakingScore';
import { useScriptPlayer, type Mode, type ScriptLine } from '../hooks/useScriptPlayer';
import { IELTS_PREP_SECONDS, IELTS_TURN_SECONDS, isCueCardTurn, parseCueCard } from '../lib/speakingRules';
import { IELTS_PARTS as PARTS, PART_META } from '../lib/ieltsParts';
import { finishPlanTask } from '../hooks/useCourse';
import { useOpenScript } from '../hooks/useOpenScript';
import { mockPath } from '../lib/speakingRoutes';

// "IELTS Speaking" — model exam conversations, read like a chat. A list grouped
// by exam part beside one open conversation, which can be listened to or taken
// as the candidate: the model answers are hidden and a timer runs on each turn
// (with the one-minute prep on Part 2). Progress shares `useSpeakingProgress`
// with the other speaking tabs — ids here are `ielts-*`.

type Part = IeltsConversation['part'];

// Examiner: British female (Emma), candidate: American male (Michael).
const VOICE = { examiner: 'bf_emma', candidate: 'am_michael' } as const;
const NAME_IDS = { a: 'speaking.ieltsExaminer', b: 'speaking.ieltsCandidate' } as const;
const TONES = { a: 'orange', b: 'cyan' } as const;


const TOPIC_ICON: Record<(typeof ieltsTopics)[number], string> = {
  'Home & Living': 'lucide:house',
  'Work & Study': 'lucide:graduation-cap',
  'Technology': 'lucide:smartphone',
  'Travel & Places': 'lucide:plane',
  'Health & Lifestyle': 'lucide:heart-pulse',
  'Media & Entertainment': 'lucide:clapperboard',
  'Environment': 'lucide:leaf',
  'Society & Culture': 'lucide:landmark',
  'Food & Culture': 'lucide:utensils',
  'Sports & Leisure': 'lucide:trophy',
  'Arts & Culture': 'lucide:palette',
};
const topicIcon = (t: string) => TOPIC_ICON[t as keyof typeof TOPIC_ICON] ?? 'lucide:message-circle';

/** "Part 2 — Describe a Skill…" → "Describe a Skill…"; the part is shown anyway. */
const shortTitle = (c: IeltsConversation) => c.title.replace(/^Part \d\s*[—-]\s*/, '');

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* ─── Turn timer ─────────────────────────────────────────────── */
/** Counts a candidate turn; a cue card counts down a minute's prep first, and
 *  says when it's over (`onTalk`). Mounted per turn, so each starts from zero. */
function TurnTimer({ part, prep, onTalk }: { part: Part; prep: boolean; onTalk: () => void }) {
  const intl = useIntl();
  const prepSeconds = prep ? IELTS_PREP_SECONDS : 0;
  const [elapsed, setElapsed] = useState(0);
  const [skippedPrep, setSkippedPrep] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const inPrep = !skippedPrep && elapsed < prepSeconds;
  useEffect(() => { if (!inPrep) onTalk(); }, [inPrep, onTalk]);
  const target = IELTS_TURN_SECONDS[part];
  const talking = skippedPrep ? elapsed : Math.max(0, elapsed - prepSeconds);
  const pct = Math.min(100, (talking / target) * 100);
  const over = talking > target;

  if (inPrep) {
    return (
      <span className="flex items-center gap-2 shrink-0">
        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent-orange/10 text-accent-orange text-xs font-bold tabular-nums">
          <Icon icon="lucide:notebook-pen" width={13} /> <FormattedMessage id="speaking.ieltsPrep" values={{ time: clock(prepSeconds - elapsed) }} />
        </span>
        <button
          onClick={() => { setSkippedPrep(true); setElapsed(0); }}
          className="text-[11px] font-semibold text-text-muted hover:text-text-primary underline-offset-2 hover:underline cursor-pointer"
        >
          <FormattedMessage id="speaking.ieltsStartTalking" />
        </button>
      </span>
    );
  }
  return (
    <span className="flex items-center gap-2 shrink-0" title={intl.formatMessage({ id: 'speaking.ieltsAimFor' }, { time: clock(target) })}>
      <span className={`text-xs font-bold tabular-nums ${over ? 'text-accent-green' : 'text-text-primary'}`}>{clock(talking)}</span>
      <span className="w-16 h-1.5 rounded-full bg-bg-tertiary overflow-hidden">
        <span className={`block h-full rounded-full transition-all duration-1000 ${over ? 'bg-accent-green' : 'bg-accent-yellow'}`} style={{ width: `${pct}%` }} />
      </span>
      <span className="text-[11px] tabular-nums text-text-muted">~{clock(target)}</span>
    </span>
  );
}

/* ─── List ───────────────────────────────────────────────────── */
/** Titles and nothing else: the open conversation says the rest about itself. */
function ConversationList({ items, activeId, onSelect, grouped }: {
  items: IeltsConversation[];
  activeId: string;
  onSelect: (id: string) => void;
  /** Headed by part — no need once the list is down to one. */
  grouped: boolean;
}) {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);
  const groups = PARTS
    .map((p) => ({ part: p, items: items.filter((c) => c.part === p) }))
    .filter((g) => g.items.length > 0);

  // Arriving on a conversation far down the list, or going on to the next one,
  // brings its row into sight. Only the list moves, never the page.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = box.current;
    const row = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !row) return;
    const top = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (top < 0 || top > list.clientHeight - row.offsetHeight) list.scrollTop += top - list.clientHeight / 3;
  }, [activeId]);

  return (
    <div ref={box} className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:-mr-2 lg:pr-2 [scrollbar-width:thin]">
      {!groups.length && <p className="px-3 py-8 text-center text-sm text-text-muted"><FormattedMessage id="speaking.noMatches" /></p>}
      {groups.map((g) => (
        <div key={g.part} className="mb-4 last:mb-0">
          {grouped && (
            <p className="px-3 mb-1 text-xs font-semibold text-text-muted">
              {g.part} · <FormattedMessage id={PART_META[g.part].nameId} />
            </p>
          )}
          {g.items.map((c) => {
            const on = c.id === activeId;
            const done = isPracticed(progress[c.id]);
            return (
              <button
                key={c.id}
                onClick={() => onSelect(c.id)}
                aria-current={on ? 'true' : undefined}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left text-[13px] leading-snug transition-colors cursor-pointer ${
                  on ? 'bg-accent-cyan/10 font-semibold text-text-primary' : 'text-text-secondary hover:bg-bg-hover/60 hover:text-text-primary'
                }`}
              >
                <span className="flex-1 min-w-0">{shortTitle(c)}</span>
                {done && <Icon icon="lucide:check" width={14} className="shrink-0 text-accent-green" aria-label={intl.formatMessage({ id: 'speaking.practiced' })} />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ─── The open conversation ──────────────────────────────────── */
function ConversationView({ conv, isOpen, onOpen, onBack, onNext, onPlaying }: {
  conv: IeltsConversation;
  /** It's the one in the address, not just what fills the pane beside the list. */
  isOpen: boolean;
  /** A run is starting: give this conversation the address, so Back returns to the list. */
  onOpen: () => void;
  onBack: () => void;
  onNext: () => void;
  /** A run is going, or its takes are up beside the script: the list makes way for them. */
  onPlaying: (playing: boolean) => void;
}) {
  const intl = useIntl();
  const navigate = useNavigate();
  const progress = useSpeakingProgress((s) => s.questions[conv.id]);
  const { markPracticed, clearPracticed } = useSpeakingProgress();
  const done = isPracticed(progress);
  const [mode, setMode] = useState<Mode>('b');
  // Per conversation — the parent keys this view by id, so switching resets it.
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const meta = PART_META[conv.part];

  // Memoised: the player stops whenever its lines change identity.
  const lines = useMemo<ScriptLine[]>(
    () => conv.exchanges.map((ex) => ({ speaker: ex.role === 'examiner' ? 'a' : 'b', text: ex.text, voice: VOICE[ex.role] })),
    [conv],
  );

  // Each of the learner's turns this run — a drawer as it goes, a summary at its end.
  const log = useTurnLog();
  const { fresh: freshRun, record, finish: endRun } = log;
  const [handsFree, setHandsFree] = useHandsFree();
  const scoring = useIeltsSpeakingScore(conv.id, conv.part);
  const { reset: resetScore } = scoring;
  const startRun = () => { freshRun(); resetScore(); };
  // The cue-card turn whose minute to prepare is over — until then the mic stays shut.
  const [talkingTurn, setTalkingTurn] = useState<number | null>(null);

  const finish = useCallback(() => {
    if (mode === 'listen') return;
    endRun();
    markPracticed(conv.id);
    toast.success(intl.formatMessage({ id: 'speaking.ieltsMockComplete' }));
    finishPlanTask('ielts-speaking');
  }, [mode, conv.id, markPracticed, intl, endRun]);

  // Shadowing is one switch for every script and on by default, but only the
  // learner's own words can be marked — so a run for a band score sets it (and
  // the lines on show) aside for this conversation, without touching the switch.
  const [forBand, setForBand] = useState(false);
  const [shadowOn, setShadowOn] = useShadowing();
  const [linesOn, setLinesOn] = useShowLines();
  const shadow = shadowOn && !forBand;
  const showLines = linesOn && !forBand;
  const setShadow = (on: boolean) => { if (on) setForBand(false); setShadowOn(on); };
  const setShowLines = (on: boolean) => { if (on) setForBand(false); setLinesOn(on); };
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
  const pickMode = (m: Mode) => { setMode(m); setRevealed(new Set()); startRun(); };

  const renderText = useCallback((line: ScriptLine) => {
    if (conv.part !== 'Part 2' || line.speaker !== 'a') return null;
    const card = parseCueCard(line.text);
    if (!card) return null;
    return (
      <span className="block whitespace-normal">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-accent-orange mb-1.5">
          <Icon icon="lucide:id-card" width={12} /> <FormattedMessage id="speaking.ieltsCueCard" />
        </span>
        <span className="block font-semibold text-text-primary">{card.task}</span>
        <span className="block mt-2 text-xs text-text-muted">You should say:</span>
        {card.points.map((p) => (
          <span key={p} className="flex items-start gap-2 mt-1 text-[13px] text-text-secondary">
            <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-accent-orange/70 shrink-0" />
            {p}
          </span>
        ))}
        {card.prep && (
          <span className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-border text-[11px] text-text-muted">
            <Icon icon="lucide:timer" width={12} /> <FormattedMessage id="speaking.ieltsCuePrep" />
          </span>
        )}
      </span>
    );
  }, [conv.part]);

  // Starts on the render after the switches have moved, so the player runs as the exam.
  const [bandRun, setBandRun] = useState(0);
  const takeForBand = () => { player.stop(); setForBand(true); pickMode('b'); onOpen(); setBandRun((n) => n + 1); };
  const playRef = useRef(player.playFrom);
  useEffect(() => { playRef.current = player.playFrom; });
  useEffect(() => { if (bandRun) void playRef.current(0); }, [bandRun]);

  const replay = () => { startRun(); setRevealed(new Set()); void player.playFrom(0); };

  const turn = player.index;
  const prep = !shadow && isCueCardTurn(lines, turn);
  const startTalking = useCallback(() => setTalkingTurn(turn), [turn]);
  // Repeating the model line for line isn't an answer of theirs to mark.
  const run = useMemo(() => spokenRun(lines, log.results), [lines, log.results]);
  const marked = shadow ? <ShadowedRun onTake={takeForBand} /> : <SpeakingScorePanel run={run} scoring={scoring} onTake={takeForBand} />;

  return (
    <article className="min-w-0">
      <TurnLogLayout log={log} active={mode !== 'listen' && player.running} lines={lines} matchScript={shadow} onReplay={replay} extra={marked}>
      <button
        onClick={() => { player.stop(); log.hide(); onBack(); }}
        className={`${spread ? '' : 'lg:hidden'} flex items-center gap-1 mb-3 text-xs font-semibold text-text-muted hover:text-text-primary cursor-pointer`}
      >
        <Icon icon="lucide:arrow-left" width={14} /> <FormattedMessage id="speaking.allConversations" />
      </button>

      {/* Header */}
      <header className="rounded-xl border border-border bg-bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-text-muted">
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${meta.chip}`}>{conv.part} · <FormattedMessage id={meta.nameId} /></span>
          <span className="flex items-center gap-1 font-semibold text-text-secondary">
            <Icon icon={topicIcon(conv.topic)} width={13} /> {conv.topic}
          </span>
          {/* How long to talk, not how long the page takes: the one time worth knowing here. */}
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-bg-tertiary font-semibold text-text-secondary">
            <Icon icon="lucide:clock" width={12} /> <FormattedMessage id={meta.aimId} />
          </span>
          {done && <span className="flex items-center gap-1 font-semibold text-accent-green"><Icon icon="lucide:check" width={12} /> <FormattedMessage id="speaking.practiced" /></span>}
        </div>
        <h2 className="mt-2 text-xl font-extrabold text-text-primary leading-tight">{shortTitle(conv)}</h2>
      </header>

      {scoring.last && !scoring.result && !player.running && <LastSpeakingScore saved={scoring.last} />}

      <Transcript
        lines={lines}
        names={{ a: intl.formatMessage({ id: NAME_IDS.a }), b: intl.formatMessage({ id: NAME_IDS.b }) }}
        tones={TONES}
        mode={mode}
        player={player}
        revealed={revealed}
        showAll={shadow || showLines}
        onReveal={(i) => (player.status === 'waiting' && player.index === i ? continueTurn() : reveal(i))}
        renderText={renderText}
      />

      <InlineTurnSummary log={log} lines={lines} matchScript={shadow} onReplay={replay} extra={marked} />

      {/* Tips + phrases */}
      {(conv.tips?.length || conv.keyPhrases?.length) ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {conv.tips && conv.tips.length > 0 && (
            <section className="rounded-xl border border-accent-green/15 bg-accent-green/5 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-accent-green mb-2.5">
                <Icon icon="lucide:lightbulb" width={13} /> <FormattedMessage id="speaking.ieltsExaminerTips" />
              </p>
              <ul className="space-y-1.5">
                {conv.tips.map((tip) => (
                  <li key={tip} className="text-xs text-text-secondary leading-relaxed flex items-start gap-2">
                    <span className="text-accent-green/60 shrink-0">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {conv.keyPhrases && conv.keyPhrases.length > 0 && (
            <section className="rounded-xl border border-accent-yellow/15 bg-accent-yellow/5 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-accent-yellow mb-2.5">
                <Icon icon="lucide:quote" width={13} /> <FormattedMessage id="speaking.keyPhrases" />
              </p>
              <PhraseChips phrases={conv.keyPhrases} voice={VOICE.candidate} />
            </section>
          )}
        </div>
      ) : null}

      <div className="mt-4 flex justify-end">
        <button
          onClick={onNext}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-text-secondary bg-bg-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
        >
          <FormattedMessage id="speaking.nextConversation" /> <Icon icon="lucide:arrow-right" width={14} />
        </button>
      </div>

      {/* Your answer and the cast, docked at the foot of the script. */}
      <PracticeDock>
        {player.status === 'waiting' && (
          <YourTurnBar
            key={player.index}
            title={intl.formatMessage({ id: 'speaking.ieltsYourAnswer' })}
            hint={intl.formatMessage({ id: shadow ? 'speaking.shadowHint' : isCueCardTurn(lines, turn) ? 'speaking.ieltsHintPart2' : 'speaking.ieltsHintDefault' })}
            onContinue={continueTurn}
            say={lines[player.index]?.text}
            continueLabel={shadow ? intl.formatMessage({ id: 'speaking.shadowContinue' }) : undefined}
            onAnswered={() => reveal(player.index)}
            scripted={shadow}
            handsFree={handsFree}
            onResult={(r) => record(player.index, r)}
            resultInDrawer={!log.hidden}
            silence={shadow ? undefined : ANSWER_SILENCE}
            keepTake={!shadow}
            hold={prep && talkingTurn !== turn}
          >
            <TurnTimer part={conv.part} prep={prep} onTalk={startTalking} />
          </YourTurnBar>
        )}
        <PlayerBar
          names={{ a: intl.formatMessage({ id: NAME_IDS.a }), b: intl.formatMessage({ id: NAME_IDS.b }) }}
          roles={['b']}
          mode={mode}
          onMode={pickMode}
          player={player}
          total={lines.length}
          shadow={shadow}
          onShadow={setShadow} showLines={showLines} onShowLines={setShowLines}
          handsFree={handsFree}
          onHandsFree={setHandsFree}
          onStart={() => { startRun(); onOpen(); }}
          onMock={() => navigate(mockPath({ from: conv.id }))}
          practiced={done}
          onPracticed={(on) => (on ? markPracticed(conv.id) : clearPracticed(conv.id))}
        />
      </PracticeDock>
      </TurnLogLayout>
    </article>
  );
}

/* ─── The tab ────────────────────────────────────────────────── */
export function IeltsSpeakingTab() {
  const intl = useIntl();
  const progress = useSpeakingProgress((s) => s.questions);
  const [part, setPart] = useState<Part | 'all'>('all');
  const [topic, setTopic] = useState<string>('all');
  // Mobile shows the list or the open conversation, not both; desktop shows both.
  const { activeId, isOpen, open, close } = useOpenScript('ielts', ieltsConversations);
  // While a conversation plays, or its takes are up, a desktop drops the list:
  // three columns leave none of them room. Closing the takes, or All
  // conversations, brings it back.
  const [playing, setPlaying] = useState(false);

  const visible = useMemo(
    () => ieltsConversations.filter((c) => (part === 'all' || c.part === part) && (topic === 'all' || c.topic === topic)),
    [part, topic],
  );
  const practiced = visible.filter((c) => isPracticed(progress[c.id])).length;
  const active = ieltsConversations.find((c) => c.id === activeId) ?? ieltsConversations[0];

  const select = useCallback((id: string) => {
    open(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [open]);

  /** The next conversation in list order, preferring ones not yet practiced. */
  const next = useCallback(() => {
    const pool = visible.length ? visible : ieltsConversations;
    const at = pool.findIndex((c) => c.id === activeId);
    const ordered = [...pool.slice(at + 1), ...pool.slice(0, Math.max(at, 0))];
    const pick = ordered.find((c) => !isPracticed(progress[c.id])) ?? ordered[0];
    if (pick) select(pick.id);
  }, [visible, activeId, progress, select]);

  /** Any conversation in the list but the open one — a new one while there are any. */
  const pickRandom = () => {
    const others = visible.filter((c) => c.id !== activeId);
    const fresh = others.filter((c) => !isPracticed(progress[c.id]));
    const from = fresh.length ? fresh : others;
    if (from.length) select(from[Math.floor(Math.random() * from.length)].id);
  };

  return (
    <div className={playing ? '' : 'lg:grid lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-6'}>
      <aside className={`${isOpen ? 'hidden lg:block' : ''} ${playing ? 'lg:hidden' : ''} lg:sticky lg:top-[calc(4.75rem+env(safe-area-inset-top))] lg:self-start ${playing ? '' : 'lg:flex'} lg:flex-col lg:h-[calc(100vh-6rem)]`}>
        <div className="space-y-2.5">
          <div className="flex gap-1 p-1 rounded-xl bg-bg-tertiary" role="group" aria-label={intl.formatMessage({ id: 'speaking.ieltsPartFilter' })}>
            {(['all', ...PARTS] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPart(p)}
                aria-pressed={part === p}
                title={p === 'all' ? undefined : intl.formatMessage({ id: PART_META[p].blurbId })}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  part === p ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {p === 'all' ? <FormattedMessage id="speaking.ieltsAllParts" /> : p}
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
              <option value="all">{intl.formatMessage({ id: 'speaking.allTopics' })}</option>
              {ieltsTopics.map((t) => <option key={t} value={t}>{t}</option>)}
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

        <ConversationList items={visible} activeId={activeId} onSelect={select} grouped={part === 'all'} />
      </aside>

      <section className={`${isOpen ? '' : 'hidden lg:block'} min-w-0`}>
        <ConversationView key={active.id} conv={active} isOpen={isOpen} onOpen={() => open(active.id)} onBack={close} onNext={next} onPlaying={setPlaying} />
      </section>
    </div>
  );
}
