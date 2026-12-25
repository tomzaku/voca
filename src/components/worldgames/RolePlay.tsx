import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { dialogues } from '../../data/englishDialogues';
import { ieltsConversations } from '../../data/englishIelts';
import { useScriptPlayer, type Mode, type ScriptLine } from '../../hooks/useScriptPlayer';
import { useFromPlan } from './world';
import { isPracticed, useSpeakingProgress } from '../../hooks/useSpeakingProgress';
import { IELTS_PREP_SECONDS, IELTS_TURN_SECONDS, isCueCardTurn, parseCueCard } from '../../lib/speakingRules';
import { CONV_VOICE_A, CONV_VOICE_B } from '../../lib/tts';
import { playCorrect, playSelect } from '../../lib/sfx';
import { useTurnLog } from '../scriptPractice';
import { PixelBar, PixelButton, PixelChip, PixelIcon } from './pixel';
import { ChatCaption, ChatReply, KeeperChat } from './KeeperChat';
import { PxTakesPanel, PxTurnTake } from './RolePlayTakes';
import { PxSpeakingScore } from './PxSpeakingScore';
import type { IeltsConversation } from '../../data/englishIelts';
import { KEEPERS } from './keepers';

// Role-play at Đông Ba market: the Speak page's Daily Dialogues (everyday) and
// IELTS Speaking (academic) scripts, played by the same script player
// (useScriptPlayer) and marked practised in the same store. Listen to both
// voices, or take a side: your lines are hidden and playback waits on each so
// you say it first — in IELTS with the part's real turn time running. Each
// line you say is recorded, scored and kept in the takes panel, as on the
// Speak page. Played as a chat (KeeperChat): the other part's line on the
// left, your turn on the right, with as much of the script on show as you want.

type Source = 'dialogue' | 'ielts';

interface Script {
  id: string;
  title: string;
  group: string;        // topic, or IELTS part
  setting: string;      // the situation, or the part's description
  names: { a: string; b: string };
  lines: ScriptLine[];
  turnSeconds: number | null;
  /** IELTS only: what it's marked as. */
  part?: IeltsConversation['part'];
}

/** A secondary button, sized for a header rather than the dock. */
type ScriptView = 'all' | 'mine' | 'none';
const SCRIPT_VIEWS: { id: ScriptView; labelId: string }[] = [
  { id: 'all', labelId: 'world.rpScriptAll' },
  { id: 'mine', labelId: 'world.rpScriptMine' },
  { id: 'none', labelId: 'world.rpScriptNone' },
];
const SMALL = '!px-2.5 !py-1 !text-[13px]';

const IELTS_VOICES = { examiner: 'bf_emma', candidate: 'am_michael' } as const;

function scriptsFor(source: Source, intl: ReturnType<typeof useIntl>): Script[] {
  if (source === 'dialogue') {
    return dialogues.map((d) => ({
      id: d.id, title: d.title, group: d.topic, setting: d.situation, names: d.speakers,
      lines: d.lines.map((l) => ({ ...l, voice: l.speaker === 'a' ? CONV_VOICE_A : CONV_VOICE_B })),
      turnSeconds: null,
    }));
  }
  return ieltsConversations.map((c) => ({
    id: c.id, title: c.title.replace(/^Part \d\s*[—-]\s*/, ''), group: c.part, setting: c.description,
    names: { a: intl.formatMessage({ id: 'speaking.ieltsExaminer' }), b: intl.formatMessage({ id: 'speaking.ieltsCandidate' }) },
    lines: c.exchanges.map((e) => ({ speaker: e.role === 'examiner' ? 'a' : 'b', text: e.text, voice: IELTS_VOICES[e.role] })),
    turnSeconds: IELTS_TURN_SECONDS[c.part],
    part: c.part,
  }));
}

/** `header` — the host's title and Close, shown at the top of whichever panel is up. */
export function RolePlay({ source, header }: { source: Source; header?: ReactNode }) {
  const intl = useIntl();
  const scripts = useMemo(() => scriptsFor(source, intl), [source, intl]);
  const progress = useSpeakingProgress((s) => s.questions);
  // From today's plan: straight into the first script not practised yet (the
  // first of all once every one is), not the list.
  const fromPlan = useFromPlan();
  const [script, setScript] = useState<Script | null>(() => (
    fromPlan ? scripts.find((s) => !isPracticed(useSpeakingProgress.getState().questions[s.id])) ?? scripts[0] ?? null : null
  ));

  const open = (s: Script) => { playSelect(); setScript(s); };
  // Random, within the topic being looked at: one not practised yet if any
  // are left.
  const random = (group: string) => {
    const others = scripts.filter((s) => s.group === group);
    const fresh = others.filter((s) => !isPracticed(progress[s.id]));
    const pool = fresh.length > 0 ? fresh : others;
    if (pool.length > 0) open(pool[Math.floor(Math.random() * pool.length)]);
  };

  if (!script) return <Picker header={header} scripts={scripts} progress={progress} onPick={open} onRandom={random} />;
  return <Stage key={script.id} source={source} header={header} script={script} onScripts={() => setScript(null)} />;
}

function Picker({ header, scripts, progress, onPick, onRandom }: {
  header?: ReactNode;
  scripts: Script[];
  progress: ReturnType<typeof useSpeakingProgress.getState>['questions'];
  onPick: (s: Script) => void;
  onRandom: (group: string) => void;
}) {
  const intl = useIntl();
  const groups = useMemo(() => [...new Set(scripts.map((s) => s.group))], [scripts]);
  const [group, setGroup] = useState(groups[0]);
  const shown = scripts.filter((s) => s.group === group);
  const practised = shown.filter((s) => isPracticed(progress[s.id])).length;
  // The same chat as the stage it leads to: the keeper offers the topics,
  // you pick the conversation — so choosing and playing read as one place.
  return (
    <KeeperChat
      skill="speaking"
      caption={<ChatCaption label={<FormattedMessage id="world.rpPick" />} aside={`${group} · ${practised} / ${shown.length}`} />}
      line={intl.formatMessage({ id: 'world.rpAsk' })}
      shows={(
        <div className="flex flex-wrap gap-1.5">
          {groups.map((g) => <PixelChip key={g} on={g === group} onClick={() => setGroup(g)}>{g}</PixelChip>)}
        </div>
      )}
      reply={(
        <ChatReply>
          {header}
          <div className="grid sm:grid-cols-2 gap-2 max-h-[38vh] overflow-y-auto p-0.5">
            {shown.map((s) => {
              const did = isPracticed(progress[s.id]);
              return (
                <button key={s.id} onClick={() => onPick(s)} className="px-pick px-notch text-left px-3 py-2.5 bg-black/20">
                  <span className="flex items-start gap-2">
                    <span className={`flex-1 text-[15px] font-extrabold leading-snug ${did ? 'text-[var(--px-muted)]' : ''}`}>{s.title}</span>
                    {/* Done ones are ticked and quietened, so what's left stands out. */}
                    {did && <PixelIcon name="check" size={2} className="shrink-0 mt-0.5 text-[var(--px-good)]" />}
                  </span>
                  <span className="block text-[13px] text-[var(--px-muted)] leading-snug mt-0.5 line-clamp-2">{s.setting}</span>
                </button>
              );
            })}
          </div>
          <PixelButton tone="gold" block onClick={() => onRandom(group)}>
            <PixelIcon name="retry" size={2} /> <FormattedMessage id="world.rpRandom" />
          </PixelButton>
        </ChatReply>
      )}
    />
  );
}

function Stage({ source, header, script, onScripts }: { source: Source; header?: ReactNode; script: Script; onScripts: () => void }) {
  const intl = useIntl();
  const markPracticed = useSpeakingProgress((s) => s.markPracticed);
  // You start with a part: that's what the stage is for. Listening only is a switch.
  const [mode, setMode] = useState<Mode>('b');
  // The part you'd take — kept while you're only listening, so switching
  // that off puts you back on the side you'd chosen.
  const [side, setSide] = useState<'a' | 'b'>('b');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [done, setDone] = useState(false);
  const log = useTurnLog();
  const finish = () => {
    if (mode === 'listen') return;
    log.finish();
    markPracticed(script.id);
    playCorrect();
    setDone(true);
  };
  const player = useScriptPlayer(script.lines, mode === 'listen' ? null : mode, finish);
  const waiting = player.status === 'waiting';

  // The candidate's clock, in IELTS, while it's your turn.
  // A cue card's minute to prepare comes first, with the mic shut.
  const [talkingTurn, setTalkingTurn] = useState<number | null>(null);
  const prep = waiting && !!script.part && mode === 'b' && talkingTurn !== player.index && isCueCardTurn(script.lines, player.index);
  const clockSeconds = prep ? IELTS_PREP_SECONDS : script.turnSeconds;
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!prep) return;
    const id = setTimeout(() => setTalkingTurn(player.index), IELTS_PREP_SECONDS * 1000);
    return () => clearTimeout(id);
  }, [prep, player.index]);
  useEffect(() => {
    if (!waiting || !clockSeconds) return;
    const end = Date.now() + clockSeconds * 1000;
    const id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 250);
    return () => { clearInterval(id); setLeft(null); };
  }, [waiting, clockSeconds, prep, player.index]);

  const reveal = (i: number) => setRevealed((r) => new Set(r).add(i));
  const moveOn = () => { reveal(player.index); player.resume(); };
  // An IELTS answer still being recorded is finished before the script goes on: it's what gets marked.
  const takeRef = useRef<{ leave: () => void }>(null);
  const continueTurn = () => { if (script.part && takeRef.current) takeRef.current.leave(); else moveOn(); };
  const pickMode = (m: Mode) => { player.stop(); setMode(m); setRevealed(new Set()); setDone(false); setTalkingTurn(null); log.fresh(); };
  // A run from the top starts a fresh set of takes.
  const playAll = () => { log.fresh(); setTalkingTurn(null); setRevealed(new Set()); setDone(false); void player.playFrom(0); };
  // The takes open over the chat from a button, and by themselves once a run
  // ends — except in IELTS, where the end of a run is the examiner's bands.
  const [sheet, setSheet] = useState(false);
  const [wasDone, setWasDone] = useState(log.finished);
  if (log.finished !== wasDone) { setWasDone(log.finished); if (log.finished && !script.part) setSheet(true); }
  const takesAvg = useMemo(() => {
    const scored = [...log.results.values()].map((r) => r.score).filter((v): v is number => v !== null);
    return scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null;
  }, [log.results]);

  // Enter continues your turn; Space plays or stops.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && waiting) { e.preventDefault(); continueTurn(); }
      else if (e.key === ' ') { e.preventDefault(); if (player.running) player.stop(); else playAll(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // How much of the script is on show. An everyday dialogue starts with all of
  // it, so you can shadow it through before trying from memory; then hide
  // your own lines, or the lot (leaving only the line being said). IELTS
  // starts with your side hidden — there the answer is yours to make.
  const [view, setView] = useState<ScriptView>(source === 'dialogue' ? 'all' : 'mine');
  const showScript = view !== 'none';
  // Keep the line being played in view.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector(`[data-line="${player.index}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [player.index]);

  const mine = (speaker: 'a' | 'b') => mode !== 'listen' && speaker === mode;

  const listening = mode === 'listen';
  const other = side === 'a' ? 'b' : 'a';
  const swap = () => { setSide(other); if (!listening) pickMode(other); };
  // "Cô Ba", from "Cô Ba · the chè seller".
  const keeperName = intl.formatMessage({ id: KEEPERS.speaking.nameId }).split(' · ')[0];

  // A chat, like every keeper's — except the voice on the left is the part
  // they're playing (the waiter, the examiner), named on their tag. Their
  // bubble holds the line being said (or, on your turn, the one you're
  // answering); yours holds your line, the mic and the controls.
  const now = player.index >= 0 ? script.lines[player.index] : undefined;
  // On your turn, what you're replying to: the last line that wasn't yours.
  const before = waiting ? script.lines.slice(0, player.index).reverse().find((l) => !mine(l.speaker)) : undefined;
  const said = waiting ? before : now;
  const cue = said?.speaker === 'a' ? parseCueCard(said.text) : null;
  const myLineHidden = waiting && view !== 'all' && !revealed.has(player.index);

  return (
    <>
      <KeeperChat
        skill="speaking"
        onClose={() => { player.stop(); onScripts(); }}
        closeLabel={intl.formatMessage({ id: 'world.rpScripts' })}
        name={said && !showScript ? script.names[said.speaker] : undefined}
        caption={<ChatCaption label={script.title} aside={player.index >= 0 ? `${player.index + 1} / ${script.lines.length}` : script.group} />}
        line={showScript || cue ? undefined : said ? said.text : script.setting}
        shows={(
          <>
          {showScript ? (
              <div ref={listRef} className="space-y-2 max-h-[34vh] overflow-y-auto pr-1">
                {script.lines.map((l, i) => {
                  const hidden = view === 'mine' && mine(l.speaker) && !revealed.has(i);
                  const current = player.index === i;
                  const card = l.speaker === 'a' ? parseCueCard(l.text) : null;
                  return (
                    <div
                      key={i}
                      data-line={i}
                      // The side you've taken is tinted jade and tagged You, as your
                      // replies are in every keeper's chat.
                      className={`px-notch px-3 py-2 ${l.speaker === 'a' ? 'mr-6 sm:mr-10' : 'ml-6 sm:ml-10'} ${mine(l.speaker) ? 'bg-[#16393b]' : l.speaker === 'a' ? 'bg-[#2a221c]' : 'bg-[#1d2a2d]'}`}
                      style={{ boxShadow: `inset 0 0 0 2px var(--px-ink)${current ? ', inset 0 0 0 4px var(--px-gold)' : ''}` }}
                    >
                      <button onClick={() => void player.playLine(i)} className="px-title !text-[11px] text-[var(--px-muted)] flex items-center gap-1.5 mb-0.5">
                        <PixelIcon name="speaker" size={1} /> {script.names[l.speaker]}
                        {mine(l.speaker) && <span className="px-nametag !py-0 !px-2 !text-[10px] !shadow-none !bg-[var(--px-jade)] !text-[#062a25]"><FormattedMessage id="world.askYou" /></span>}
                      </button>
                      {hidden ? (
                        <button onClick={() => reveal(i)} title={intl.formatMessage({ id: 'world.rpReveal' })} className="text-[15px] text-[var(--px-muted)] tracking-widest hover:text-[var(--px-text)]">
                          • • • • • • <span className="tracking-normal text-[12px] ml-1"><FormattedMessage id="world.rpReveal" /></span>
                        </button>
                      ) : card ? (
                        <div className="text-[15px] leading-snug">
                          <p>{card.task}</p>
                          <p className="px-title !text-[11px] text-[var(--px-gold)] mt-1"><FormattedMessage id="world.rpCue" /></p>
                          <ul className="list-disc pl-5">{card.points.map((p) => <li key={p}>{p}</li>)}</ul>
                        </div>
                      ) : (
                        <p className="text-[15px] leading-snug">{l.text}</p>
                      )}
                    </div>
                  );
                })}
              </div>
        ) : cue ? (
          <div className="text-[16px] leading-snug">
            <p>{cue.task}</p>
            <p className="px-title !text-[11px] text-[var(--px-gold)] mt-1"><FormattedMessage id="world.rpCue" /></p>
            <ul className="list-disc pl-5">{cue.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        ) : null}
          {/* The script is theirs to hand over: how much of it shows sits in
              their box, and its close button goes back to the list of them
              (where a random one can be picked) — yours keeps only what you
              do on your turn. */}
          <div className={`flex flex-wrap items-center gap-1.5 ${showScript || cue ? 'mt-3 pt-3 border-t border-dashed border-white/15' : ''}`}>
            <span className="px-title !text-[11px] text-[var(--px-muted)]"><FormattedMessage id="world.rpScriptLabel" /></span>
            {SCRIPT_VIEWS.filter((v) => v.id !== 'mine' || mode !== 'listen').map((v) => (
              <PixelChip key={v.id} on={view === v.id || (v.id === 'all' && view === 'mine' && mode === 'listen')} onClick={() => setView(v.id)}>
                <FormattedMessage id={v.labelId} />
              </PixelChip>
            ))}
          </div>
          </>
        )}
        reply={(
          <ChatReply>
            {header}
            {/* Your turn, when it is one: say it, then continue. */}
            {waiting && (
              <>
                {myLineHidden ? (
                  <button onClick={() => reveal(player.index)} title={intl.formatMessage({ id: 'world.rpReveal' })} className="block text-left text-[15px] text-[var(--px-muted)] tracking-widest hover:text-[var(--px-text)]">
                    • • • • • • <span className="tracking-normal text-[12px] ml-1"><FormattedMessage id="world.rpReveal" /></span>
                  </button>
                ) : (
                  <p className="text-[17px] font-bold leading-snug">{script.lines[player.index].text}</p>
                )}
                {left !== null && clockSeconds && (
                  <div className="flex items-center gap-2">
                    <PixelBar className="flex-1" pct={(left / clockSeconds) * 100} color={prep ? 'var(--px-gold)' : left <= 5 ? 'var(--px-bad)' : 'var(--px-sky)'} label={prep ? intl.formatMessage({ id: 'speaking.ieltsPrep' }, { time: `${left}s` }) : `${intl.formatMessage({ id: 'world.rpTime' })} · ${left}s`} />
                    {prep && <PixelButton tone="gold" size="sm" onClick={() => setTalkingTurn(player.index)}><FormattedMessage id="speaking.ieltsStartTalking" /></PixelButton>}
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <PxTurnTake
                    key={player.index}
                    ref={takeRef}
                    hold={prep}
                    onLeave={script.part ? moveOn : undefined}
                    say={script.lines[player.index].text}
                    scripted={source === 'dialogue'}
                    onAnswered={() => reveal(player.index)}
                    onResult={(r) => log.record(player.index, r)}
                  />
                  <PixelButton tone="red" className="shrink-0" onClick={continueTurn}><FormattedMessage id="world.rpContinue" /> <span className="max-sm:hidden">↵</span></PixelButton>
                </div>
              </>
            )}
            {/* Always there, mid-run too: taking the other part, or going
                back to just listening, is one tap — not Back and the script
                picked all over again. Switching starts the run afresh. */}
            {done && !waiting && <p className="px-title text-[var(--px-good)] flex items-center gap-1.5"><PixelIcon name="check" size={2} /><FormattedMessage id="world.rpDone" /></p>}
            {script.part && mode === 'b' && log.results.size > 0 && (done || log.finished) && !waiting && (
              <PxSpeakingScore id={script.id} part={script.part} lines={script.lines} log={log} />
            )}
            {/* The cast: who the keeper plays and who you play (tap yours to
                take the other). Only listening is its own switch — it isn't a part. */}
            <div className={waiting ? 'pt-3 border-t border-dashed border-white/15' : ''}>
              <div className="flex items-stretch gap-2">
                <div className="flex-1 min-w-0 px-notch px-3 py-2 bg-black/25 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)]">
                  <span className="block text-[10px] font-extrabold uppercase tracking-[0.12em] text-[var(--px-muted)] truncate">
                    <FormattedMessage id="world.rpTheyPlay" values={{ name: keeperName }} />
                  </span>
                  <span className="block text-[16px] font-extrabold truncate">
                    {listening ? `${script.names.a} · ${script.names.b}` : script.names[other]}
                  </span>
                </div>
                {/* Your part is the one that changes, so the way to change it is
                    on your card — not a button floating between the two. */}
                <button
                  onClick={() => (listening ? pickMode(side) : swap())}
                  title={intl.formatMessage({ id: 'world.rpSwap' })}
                  className={`group flex-1 min-w-0 flex items-center gap-2 text-left px-notch px-3 py-2 ${listening ? 'bg-black/25 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] opacity-60' : 'bg-[rgba(127,224,207,0.13)] shadow-[inset_0_0_0_2px_var(--px-jade)]'}`}
                >
                  <span className="flex-1 min-w-0">
                    <span className={`block text-[10px] font-extrabold uppercase tracking-[0.12em] truncate ${listening ? 'text-[var(--px-muted)]' : 'text-[var(--px-jade)]'}`}>
                      <FormattedMessage id="world.rpYouPlay" />
                    </span>
                    <span className="block text-[16px] font-extrabold truncate">{script.names[side]}</span>
                  </span>
                  {!listening && (
                    <span className="shrink-0 flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-extrabold text-[var(--px-jade)] bg-black/30 shadow-[inset_0_0_0_1px_rgba(127,224,207,0.45)] group-hover:bg-black/45">
                      <span aria-hidden className="text-[14px] leading-none">⇄</span> <FormattedMessage id="world.rpSwitch" />
                    </span>
                  )}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button role="switch" aria-checked={listening} onClick={() => pickMode(listening ? side : 'listen')} className="flex items-center gap-2 text-[14px] font-bold">
                  <span className={`relative w-9 h-5 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)] ${listening ? 'bg-[var(--px-gold)]' : 'bg-black/45'}`}>
                    <span className={`absolute top-[3px] w-3.5 h-3.5 rounded-full transition-[left] ${listening ? 'left-[19px] bg-[#2a1d06]' : 'left-[3px] bg-[#cfd5e6]'}`} />
                  </span>
                  <FormattedMessage id="world.rpListenOnly" />
                </button>
                <span className="flex-1" />
                <PixelButton tone="sky" className="max-sm:w-full" onClick={() => (player.running ? player.stop() : playAll())}>
                  <PixelIcon name={player.running ? 'close' : 'play'} size={2} />
                  <FormattedMessage id={player.running ? 'listening.stop' : 'listening.play'} />
                </PixelButton>
              </div>
            </div>
            {mode !== 'listen' && log.results.size > 0 && (
              <PixelButton tone="sky" className={SMALL} onClick={() => setSheet(true)}>
                <PixelIcon name="mic" size={2} /> <FormattedMessage id="world.rpTakes" /> · {log.results.size}
                {takesAvg !== null && <span className="ml-1">· {takesAvg}</span>}
              </PixelButton>
            )}
          </ChatReply>
        )}
      />

      {sheet && mode !== 'listen' && log.results.size > 0 && (
        <PxTakesPanel sheet log={log} lines={script.lines} matchScript={source === 'dialogue'} onClose={() => setSheet(false)} onReplay={() => { setSheet(false); playAll(); }} />
      )}
    </>
  );
}
