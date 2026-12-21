import { useEffect, useRef, useState, type FormEvent } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { Look } from '../../game/wardrobe';
import { GroupCall } from '../../lib/groupCall';
import { JOINS_MUTED, STUDY_ROOM_MAX, STUDY_ROOMS, StudyRooms as Rooms, type RoomChat, type RoomMember, type StudyRoomId } from '../../lib/studyRoom';
import { LookSprite } from './LookSprite';
import { HudClose, PixelButton, PixelIcon, type PixelIconName } from './pixel';

// Hai Bà Trưng's study rooms, from the board in the school's forecourt (east of the gate; the class noticeboard is west): pick a
// room and study with whoever's in it — a group voice call and a chat
// (lib/studyRoom, lib/groupCall). The room list shows who's in each before
// you go in.
//
// You stay in a room after closing the board: it folds into a small bar
// (mute, open, leave) so you can walk Huế and keep talking. GameWorld keeps
// which room you're in and keeps this mounted while you're in one.

const ICONS: Record<StudyRoomId, PixelIconName> = {
  open: 'people', ielts: 'cap', vocab: 'book', grammar: 'pencil', beginners: 'lotus', quiet: 'teapot',
};
/** A level over this is someone talking. */
const SPEAKING = 0.035;

interface Me { id: string; name: string; look: Look }

export function StudyRooms({ me, open, room, onRoom, onOpen, onClose, signIn }: {
  /** Null signed out: the board says to sign in. */
  me: Me | null;
  /** The board's open (otherwise, in a room, just the bar). */
  open: boolean;
  room: StudyRoomId | null;
  onRoom: (room: StudyRoomId | null) => void;
  /** Open the board again, from the bar. */
  onOpen: () => void;
  /** Fold the board away. */
  onClose: () => void;
  signIn?: () => void;
}) {
  const intl = useIntl();
  const [members, setMembers] = useState<RoomMember[]>([]);
  const [chat, setChat] = useState<RoomChat[]>([]);
  const [muted, setMuted] = useState(false);
  const [mic, setMic] = useState<'asking' | 'on' | 'denied'>('asking');
  const [speaking, setSpeaking] = useState<Set<string>>(new Set());
  const [, setTick] = useState(0);
  const roomsRef = useRef<Rooms | null>(null);
  const callRef = useRef<GroupCall | null>(null);
  const meId = me?.id;

  // The school's channel, for as long as the board or a room is up.
  useEffect(() => {
    if (!me) return;
    const rooms = new Rooms(me, {
      members: setMembers,
      signal: (from, type, sdp) => void callRef.current?.receive(from, type, sdp),
      chat: (m) => setChat((l) => [...l.slice(-49), m]),
    });
    roomsRef.current = rooms;
    void rooms.connect();
    return () => { rooms.disconnect(); roomsRef.current = null; };
    // Renames go through updateMe below, not a reconnect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meId]);
  useEffect(() => { if (me) roomsRef.current?.updateMe(me); }, [me?.name, me?.look]); // eslint-disable-line react-hooks/exhaustive-deps

  // In a room: be counted there, and call whoever else is.
  useEffect(() => {
    const rooms = roomsRef.current;
    if (!room || !meId || !rooms) return;
    const startMuted = JOINS_MUTED.includes(room);
    setMuted(startMuted);
    setMic('asking');
    setChat([]);
    rooms.enter(room, startMuted);
    const call = new GroupCall(meId, (s) => rooms.signal(s), () => setTick((t) => t + 1));
    callRef.current = call;
    void call.start(startMuted).then((ok) => setMic(ok ? 'on' : 'denied'));
    // Who's talking, a few times a second.
    const poll = window.setInterval(() => {
      const next = new Set<string>();
      for (const [id, v] of call.levels()) if (v > SPEAKING) next.add(id);
      setSpeaking((prev) => (prev.size === next.size && [...next].every((id) => prev.has(id)) ? prev : next));
    }, 200);
    return () => { window.clearInterval(poll); call.close(); callRef.current = null; rooms.leave(); setSpeaking(new Set()); };
  }, [room, meId]);

  const here = room ? members.filter((m) => m.room === room) : [];
  useEffect(() => { callRef.current?.sync(here.map((m) => m.id)); });

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    callRef.current?.setMuted(m);
    roomsRef.current?.setMuted(m);
  };
  const nameOf = (id: string) => members.find((m) => m.id === id)?.name ?? '?';
  const roomName = (r: StudyRoomId) => intl.formatMessage({ id: `world.study.${r}` });

  // ── Folded: a bar to keep talking while you walk ──
  if (!open) {
    if (!room) return null;
    return (
      <div className="px absolute left-1/2 -translate-x-1/2 top-20 sm:top-3 z-30 px-in-up" onKeyDown={(e) => e.stopPropagation()}>
        <div className="px-frame px-notch flex items-center gap-2 pl-3 pr-2 py-1.5">
          <PixelIcon name={ICONS[room]} size={2} />
          <span className="px-title !text-[13px] text-[var(--px-gold)] whitespace-nowrap">{roomName(room)}</span>
          <div className="flex -space-x-2">
            {here.slice(0, STUDY_ROOM_MAX).map((m) => (
              <span key={m.id} title={m.name}
                className={`w-7 h-7 rounded-full overflow-hidden grid place-items-end bg-white/10 ${speaking.has(m.id) ? 'ring-2 ring-[var(--px-jade)]' : 'ring-1 ring-white/20'}`}>
                <LookSprite look={m.look} scale={1} />
              </span>
            ))}
          </div>
          <PixelButton size="sm" tone={muted ? 'bad' : 'paper'} aria-pressed={muted} onClick={toggleMute} disabled={mic !== 'on'}>
            <PixelIcon name="mic" size={1} /> <FormattedMessage id={muted ? 'world.talkUnmute' : 'world.talkMute'} />
          </PixelButton>
          <PixelButton size="sm" tone="sky" onClick={onOpen}><FormattedMessage id="world.study.show" /></PixelButton>
          <PixelButton size="sm" tone="red" onClick={() => onRoom(null)}><FormattedMessage id="world.study.leave" /></PixelButton>
        </div>
      </div>
    );
  }

  return (
    <div className="px absolute inset-0 z-40 flex items-end sm:items-center justify-center p-3 bg-black/25" onKeyDown={(e) => e.stopPropagation()}>
      <div className="px-notch px-frame w-full max-w-[560px] p-4 px-in-up max-h-full overflow-y-auto">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="px-title !text-[18px] text-[var(--px-gold)] flex items-center gap-2">
              <PixelIcon name={room ? ICONS[room] : 'people'} size={2} />
              {room ? roomName(room) : <FormattedMessage id="world.studyTitle" />}
            </p>
            <p className="text-[12px] opacity-80">
              <FormattedMessage id={room ? `world.study.${room}Blurb` : 'world.study.how'} />
            </p>
          </div>
          <HudClose inline onClick={onClose} label={room ? intl.formatMessage({ id: 'world.study.fold' }) : undefined} />
        </div>

        {!me ? (
          <div className="px-notch px-inset p-4 space-y-3 text-center">
            <p><FormattedMessage id="world.study.signIn" /></p>
            {signIn && <PixelButton tone="sky" onClick={signIn}><FormattedMessage id="world.liveSignInShort" /></PixelButton>}
          </div>
        ) : !room ? (
          <RoomList members={members} meId={me.id} roomName={roomName} onJoin={onRoom} />
        ) : (
          <InRoom
            here={here} meId={me.id} speaking={speaking} mic={mic} muted={muted}
            linkOf={(id) => callRef.current?.linkOf(id) ?? 'connecting'}
            chat={chat} nameOf={nameOf}
            onSay={(text) => {
              const sent = roomsRef.current?.say(text);
              if (sent) setChat((l) => [...l.slice(-49), { key: `${Date.now()}${Math.random()}`, from: me.id, text: sent }]);
            }}
            onMute={toggleMute}
            onLeave={() => onRoom(null)}
            onFold={onClose}
          />
        )}
      </div>
    </div>
  );
}

function RoomList({ members, meId, roomName, onJoin }: {
  members: RoomMember[];
  meId: string;
  roomName: (r: StudyRoomId) => string;
  onJoin: (r: StudyRoomId) => void;
}) {
  return (
    <ul className="space-y-2">
      {STUDY_ROOMS.map((r) => {
        const inIt = members.filter((m) => m.room === r && m.id !== meId);
        const full = inIt.length >= STUDY_ROOM_MAX;
        return (
          <li key={r} className="px-notch px-inset p-3 flex items-center gap-3">
            <span className="text-[var(--px-gold)] shrink-0"><PixelIcon name={ICONS[r]} size={2} /></span>
            <div className="flex-1 min-w-0">
              <p className="px-title !text-[14px] text-[var(--px-text)]">{roomName(r)}</p>
              <p className="text-[12px] text-[var(--px-muted)] leading-snug"><FormattedMessage id={`world.study.${r}Blurb`} /></p>
              {inIt.length > 0 && (
                <p className="text-[12px] text-[var(--px-jade)] mt-0.5 truncate">{inIt.map((m) => m.name).join(', ')}</p>
              )}
            </div>
            <span className="text-[12px] tabular-nums text-[var(--px-muted)] shrink-0">{inIt.length}/{STUDY_ROOM_MAX}</span>
            <PixelButton size="sm" tone={inIt.length ? 'gold' : 'paper'} disabled={full} onClick={() => onJoin(r)}>
              <FormattedMessage id={full ? 'world.study.full' : 'world.study.join'} />
            </PixelButton>
          </li>
        );
      })}
    </ul>
  );
}

function InRoom({ here, meId, speaking, mic, muted, linkOf, chat, nameOf, onSay, onMute, onLeave, onFold }: {
  here: RoomMember[];
  meId: string;
  speaking: Set<string>;
  mic: 'asking' | 'on' | 'denied';
  muted: boolean;
  linkOf: (id: string) => 'connecting' | 'connected' | 'failed';
  chat: RoomChat[];
  nameOf: (id: string) => string;
  onSay: (text: string) => void;
  onMute: () => void;
  onLeave: () => void;
  onFold: () => void;
}) {
  const intl = useIntl();
  const [draft, setDraft] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight }); }, [chat.length]);
  const send = (e: FormEvent) => { e.preventDefault(); if (draft.trim()) { onSay(draft); setDraft(''); } };
  // Me first, then the others as they came.
  const people = [...here.filter((m) => m.id === meId), ...here.filter((m) => m.id !== meId)];

  return (
    <>
      {mic !== 'on' && (
        <p className={`mb-2 text-[13px] font-bold ${mic === 'denied' ? 'text-[var(--px-bad)]' : 'text-[var(--px-muted)]'}`}>
          <FormattedMessage id={mic === 'denied' ? 'world.study.noMic' : 'world.study.askingMic'} />
        </p>
      )}
      {people.length <= 1 && (
        <p className="mb-2 text-[13px] text-[var(--px-muted)]"><FormattedMessage id="world.study.alone" /></p>
      )}

      <ul className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {people.map((m) => {
          const mine = m.id === meId;
          const link = mine ? 'connected' : linkOf(m.id);
          return (
            <li key={m.id} className={`px-notch px-inset p-2 flex flex-col items-center gap-1 transition-shadow ${speaking.has(m.id) ? 'shadow-[inset_0_0_0_2px_var(--px-jade),0_0_18px_rgba(127,224,207,0.3)]' : ''}`}>
              <div className={`h-12 grid place-items-end ${link === 'connected' ? '' : 'opacity-50'}`}><LookSprite look={m.look} scale={2} /></div>
              <p className="text-[12px] font-bold truncate max-w-full">{mine ? intl.formatMessage({ id: 'world.study.you' }) : m.name}</p>
              <p className="text-[11px] text-[var(--px-muted)] h-4">
                {m.muted ? <FormattedMessage id="world.study.muted" />
                  : link === 'failed' ? <span className="text-[var(--px-bad)]"><FormattedMessage id="world.study.noLink" /></span>
                  : link === 'connecting' ? <FormattedMessage id="world.study.linking" />
                  : speaking.has(m.id) ? <span className="text-[var(--px-jade)]"><PixelIcon name="speaker" size={1} /></span> : null}
              </p>
            </li>
          );
        })}
      </ul>

      <div ref={logRef} className="mt-3 px-notch px-inset p-2 h-36 overflow-y-auto text-[13px] space-y-1">
        {chat.length === 0 ? (
          <p className="text-[var(--px-muted)]"><FormattedMessage id="world.study.chatEmpty" /></p>
        ) : chat.map((c) => (
          <p key={c.key} className="leading-snug break-words">
            <b className={c.from === meId ? 'text-[var(--px-sky)]' : 'text-[var(--px-gold)]'}>{c.from === meId ? intl.formatMessage({ id: 'world.study.you' }) : nameOf(c.from)}</b>{' '}{c.text}
          </p>
        ))}
      </div>
      <form onSubmit={send} className="mt-2 flex gap-2">
        <input
          value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={120}
          placeholder={intl.formatMessage({ id: 'world.study.say' })}
          className="flex-1 min-w-0 rounded-xl px-3 py-2 bg-[var(--px-paper-2)] text-[var(--px-text)] text-[14px] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--px-gold)]"
        />
        <PixelButton size="sm" type="submit" disabled={!draft.trim()}><FormattedMessage id="world.study.send" /></PixelButton>
      </form>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <PixelButton tone={muted ? 'bad' : 'paper'} aria-pressed={muted} onClick={onMute} disabled={mic !== 'on'}>
          <FormattedMessage id={muted ? 'world.talkUnmute' : 'world.talkMute'} />
        </PixelButton>
        <PixelButton tone="sky" onClick={onFold}><FormattedMessage id="world.study.walk" /></PixelButton>
        <PixelButton tone="red" onClick={onLeave}><FormattedMessage id="world.study.leave" /></PixelButton>
      </div>
    </>
  );
}
