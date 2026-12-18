import { useEffect, useRef, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useMatch } from '../../hooks/useMatch';
import { VoiceCall, isSignal, type CallState, type Signal } from '../../lib/voiceCall';
import type { MatchLink } from '../../lib/worldLive';
import { CallCaptions } from './CallCaptions';
import { CallScoreboard } from './CallScoreboard';
import { DialogueLines } from './DialogueLines';
import { TalkCallHeader } from './TalkCallHeader';
import { TalkLobby } from './TalkLobby';
import { byId, other, parseSetup, pickDialogue, type Script, type TalkSetup } from './talkSetup';
import { clip, useCallCaptions } from './useCallCaptions';
import { useLineScores } from './useLineScores';

// Talking with another player in Huế: a voice call between the two of you
// (lib/voiceCall), and a dialogue to read together. First a lobby: the host
// picks the dialogue, either can swap parts, each can practise their part
// alone, and once both are ready the reading starts — whoever's line it is
// moves it on, and every line is scored from the live captions.

export function TalkCall({ link, onClose }: { link: MatchLink; onClose: () => void }) {
  const [state, setState] = useState<CallState>('mic');
  const [muted, setMuted] = useState(false);
  const [setup, setSetup] = useState<TalkSetup | null>(null);
  const [ready, setReady] = useState({ me: false, them: false });
  const [practising, setPractising] = useState(false);
  const [script, setScriptOnly] = useState<Script | null>(null);
  // Each time a dialogue starts (or starts over), its scores start again.
  const [round, setRound] = useState(0);
  const setScript = (s: Script) => { if (s.at === 0) setRound((r) => r + 1); setScriptOnly(s); };
  const dialogue = script ? byId(script.id) : undefined;
  const hostRole = setup?.hostRole ?? 'a';
  const mine = link.host ? hostRole : other(hostRole);
  const scores = useLineScores(dialogue, script, round, mine);
  const callRef = useRef<VoiceCall | null>(null);
  /** A description that came before the call was set up, handed to it then. */
  const early = useRef<Signal | null>(null);
  const [peerNoMic, setPeerNoMic] = useState(false);
  const [theirs, setTheirs] = useState('');
  const [captionsOn, setCaptionsOn] = useState(true);
  const [since, setSince] = useState<number | null>(null);

  const share = (s: Script) => { setScript(s); link.send({ kind: 'script', id: s.id, at: s.at }); };
  const toLobby = () => { setScriptOnly(null); setReady({ me: false, them: false }); };
  // The host starts the reading the moment both are ready.
  const go = () => { if (setup) { share({ id: setup.id, at: 0 }); setReady({ me: false, them: false }); } };

  const { start, left } = useMatch<TalkSetup>(
    link,
    async () => ({ id: pickDialogue(), hostRole: 'a' }),
    parseSetup,
    (d) => {
      if (isSignal(d)) { if (callRef.current) void callRef.current.receive(d); else early.current = d; }
      else if (d.kind === 'nomic') setPeerNoMic(true);
      else if (d.kind === 'said' && typeof d.text === 'string') { setTheirs(clip(d.text)); scores.hear('them', clip(d.text)); }
      else if (d.kind === 'script' && byId(d.id) && Number.isInteger(d.at)) setScript({ id: String(d.id), at: Number(d.at) });
      else if (d.kind === 'setup') { const next = parseSetup(d); if (next) { setSetup(next); toLobby(); } }
      else if (d.kind === 'lobby') toLobby();
      else if (d.kind === 'lobbyReady') {
        setReady((r) => ({ ...r, them: d.on === true }));
        if (link.host && d.on === true && ready.me) go();
      }
    },
    (s) => setSetup(s),
  );

  // The call starts once the match has: both sides are listening by then.
  useEffect(() => {
    if (!start) return;
    const call = new VoiceCall(link.host, (s) => link.send(s), (st) => {
      setState(st);
      if (st === 'connected') setSince((at) => at ?? Date.now());
      if (st === 'micDenied') link.send({ kind: 'nomic' });
    });
    callRef.current = call;
    if (early.current) { void call.receive(early.current); early.current = null; }
    void call.start();
    return () => { call.close(); callRef.current = null; };
  }, [start, link]);
  useEffect(() => { if (left) callRef.current?.close(); }, [left]);

  const name = link.peer.name;
  const changeSetup = (next: TalkSetup) => { setSetup(next); toLobby(); link.send({ kind: 'setup', ...next }); };
  const backToLobby = () => { toLobby(); link.send({ kind: 'lobby' }); };
  const toggleReady = (on: boolean) => {
    setReady((r) => ({ ...r, me: on }));
    link.send({ kind: 'lobbyReady', on });
    if (link.host && on && ready.them) go();
  };
  const line = dialogue && script && script.at < dialogue.lines.length ? dialogue.lines[script.at] : null;
  const myTurn = line?.speaker === mine;

  const listening = captionsOn && !muted && !left && state === 'connected' && !(practising && !script);
  const { mine: said, supported: canCaption } = useCallCaptions(listening, (text) => { link.send({ kind: 'said', text }); scores.hear('me', text); });
  const finished = !!dialogue && !!script && script.at >= dialogue.lines.length;
  const countOf = (s: 'a' | 'b') => dialogue?.lines.filter((l) => l.speaker === s).length ?? 0;

  const toggleMute = () => { const m = !muted; setMuted(m); callRef.current?.setMuted(m); };

  const status = left ? <FormattedMessage id="world.duelLeft" values={{ name }} />
    : !start ? <FormattedMessage id="world.duelWaiting" values={{ name }} />
    : peerNoMic && state !== 'connected' ? <FormattedMessage id="world.talk.peerNoMic" values={{ name }} />
    : state === 'connected' ? null
    : <FormattedMessage id={`world.talk.${state}`} values={{ name }} />;
  const bad = state === 'failed' || state === 'micDenied';
  const button = 'rounded-2xl py-3 text-[15px] font-extrabold transition-colors disabled:opacity-50';
  const small = 'rounded-xl px-3 py-2 text-[13px] font-extrabold transition-colors';

  return (
    <div className="absolute inset-0 z-40 flex items-end sm:items-center justify-center p-3 bg-black/25" onKeyDown={(e) => e.stopPropagation()}>
      <div className="px-in-up w-full max-w-[460px] max-h-[92%] flex flex-col p-5 rounded-3xl border border-border bg-bg-secondary/90 backdrop-blur-xl shadow-2xl text-text-primary">
        <TalkCallHeader name={name} look={link.peer.look} since={left ? null : since} live={state === 'connected' && !muted && !left} />

        {status && (
          <p className={`mt-3 text-[13px] font-bold leading-snug ${bad ? 'text-accent-red' : 'text-text-muted'}`}>{status}</p>
        )}

        {setup && !script && !left && (
          <TalkLobby setup={setup} host={link.host} name={name} ready={ready}
            practising={practising} onPractise={setPractising} onSetup={changeSetup} onReady={toggleReady} />
        )}

        {/* The dialogue: the line being read in a box, the rest around it. */}
        {dialogue && script && !left && (
          <>
            <p className="mt-4 text-[14px] font-bold text-text-muted truncate">
              {dialogue.title} · <FormattedMessage id="world.talkYouAre" values={{ role: dialogue.speakers[mine] }} />
            </p>
            <p className="text-[12px] text-text-muted/80 leading-snug mb-2">{dialogue.situation}</p>
            <DialogueLines dialogue={dialogue} at={script.at} mine={mine} name={name} scoreAt={scores.scoreAt} />
            {finished && (
              <CallScoreboard name={name} me={scores.me} them={scores.them} myCount={countOf(mine)} theirCount={countOf(mine === 'a' ? 'b' : 'a')} />
            )}
            <div className="flex flex-wrap gap-2 mt-3">
              {line ? (
                <button disabled={!myTurn} onClick={() => share({ ...script, at: script.at + 1 })}
                  className={`${small} ${myTurn ? 'bg-accent-cyan text-bg-primary hover:brightness-110' : 'bg-bg-hover text-text-muted'}`}>
                  <FormattedMessage id={myTurn ? 'world.talkSaidIt' : 'world.talkTheirTurn'} values={{ name }} />
                </button>
              ) : (
                <button onClick={() => share({ ...script, at: 0 })} className={`${small} bg-accent-cyan text-bg-primary hover:brightness-110`}>
                  <FormattedMessage id="world.talkAgain" />
                </button>
              )}
              <button onClick={backToLobby} className={`${small} border border-border text-text-secondary hover:bg-bg-hover`}>
                <FormattedMessage id="world.talkBackToTopics" />
              </button>
            </div>
          </>
        )}

        {start && !left && (state === 'connected' || said || theirs) && (
          <CallCaptions name={name} theirs={theirs} said={said} listening={listening} canCaption={canCaption}
            captionsOn={captionsOn} onToggle={() => setCaptionsOn((c) => !c)} />
        )}

        {left ? (
          <button onClick={onClose} className={`${button} mt-5 bg-accent-cyan text-bg-primary`}><FormattedMessage id="world.duelDone" /></button>
        ) : (
          <div className="grid grid-cols-2 gap-3 mt-5">
            <button onClick={toggleMute} disabled={state !== 'connected' && state !== 'connecting'}
              className={`${button} ${muted ? 'bg-accent-red/20 text-accent-red' : 'bg-bg-hover hover:brightness-110'}`}>
              <FormattedMessage id={muted ? 'world.talkUnmute' : 'world.talkMute'} />
            </button>
            <button onClick={onClose} className={`${button} bg-[#e2445f] text-white hover:brightness-110`}>
              <FormattedMessage id="world.talkHangUp" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
