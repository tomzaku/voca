import type { RealtimeChannel } from '@supabase/supabase-js';
import { supabase } from './supabase';
import { cleanChat, loadBlocked } from './worldLive';
import { parseLook, type Look } from '../game/wardrobe';
import type { CallSignal } from './groupCall';

// Hai Bà Trưng's study rooms: a few rooms anyone signed in can walk into to study
// with whoever's there — a group voice call (lib/groupCall) and a chat. No
// tables: a room is there while someone's in it.
//
// Two Realtime channels. The school's (`study:hue`) has a presence for each
// player in a room — which room, their name and look, whether they're muted —
// so the room list shows who's where before you go in. Each room's own
// (`study:hue:<room>`) carries the call's descriptions and the chat, so
// nobody downloads every other room's traffic.
//
// Like the world's channel these are open: `from` is what the sender says.
// A block (worldLive's list) holds here too — they're never linked to, and
// what they say is dropped.

export const STUDY_ROOMS = ['open', 'ielts', 'vocab', 'grammar', 'beginners', 'quiet'] as const;
export type StudyRoomId = (typeof STUDY_ROOMS)[number];
export const isStudyRoom = (r: unknown): r is StudyRoomId => STUDY_ROOMS.includes(r as StudyRoomId);
/** A mesh call's limit (lib/groupCall). */
export const STUDY_ROOM_MAX = 6;
/** Rooms where you come in muted: the quiet one's for studying side by side. */
export const JOINS_MUTED: StudyRoomId[] = ['quiet'];

export interface RoomMember { id: string; name: string; look: Look; room: StudyRoomId; muted: boolean }
export interface RoomChat { key: string; from: string; text: string }

const SCHOOL = 'study:hue';

interface Handlers {
  /** Everyone in any room, me included. */
  members: (all: RoomMember[]) => void;
  signal: (from: string, type: 'offer' | 'answer', sdp: string) => void;
  chat: (m: RoomChat) => void;
}

export class StudyRooms {
  private school: RealtimeChannel | null = null;
  private room: RealtimeChannel | null = null;
  private roomId: StudyRoomId | null = null;
  private muted = false;
  private subscribed = false;
  private roomUp = false;
  private closed = false;
  private blocked = loadBlocked();

  constructor(private me: { id: string; name: string; look: Look }, private on: Handlers) {}

  /** Listen to who's in which room (and be counted once in one). */
  async connect() {
    if (!supabase || this.school) return;
    // A channel of the same name still going away would be handed back and
    // torn down under us (as in WorldLive).
    for (const old of supabase.getChannels().filter((c) => c.topic.startsWith(`realtime:${SCHOOL}`))) await supabase.removeChannel(old);
    if (this.closed || this.school) return;
    const ch = supabase.channel(SCHOOL, { config: { presence: { key: this.me.id } } });
    ch.on('presence', { event: 'sync' }, () => {
      const out: RoomMember[] = [];
      for (const [id, metas] of Object.entries(ch.presenceState<{ name: unknown; look: unknown; room: unknown; muted: unknown }>())) {
        const m = metas[metas.length - 1];
        if (!isStudyRoom(m.room) || (id !== this.me.id && this.blocked.has(id))) continue;
        out.push({ id, name: String(m.name ?? '').slice(0, 24) || 'Buddy', look: parseLook(m.look), room: m.room, muted: m.muted === true });
      }
      this.on.members(out);
    });
    ch.subscribe((status) => {
      if (status !== 'SUBSCRIBED') return;
      this.subscribed = true;
      this.announce();
    });
    this.school = ch;
  }

  /** Into a room (out of any other). */
  enter(room: StudyRoomId, muted: boolean) {
    if (!supabase || this.closed) return;
    this.muted = muted;
    if (this.roomId !== room) {
      this.leaveRoom();
      this.roomId = room;
      const ch = supabase.channel(`${SCHOOL}:${room}`, { config: { broadcast: { self: false } } });
      ch.on('broadcast', { event: 'sig' }, ({ payload }) => {
        const p = payload as { from?: unknown } & Partial<CallSignal>;
        if (typeof p?.from !== 'string' || p.to !== this.me.id || this.blocked.has(p.from)) return;
        if ((p.type !== 'offer' && p.type !== 'answer') || typeof p.sdp !== 'string' || p.sdp.length > 20000) return;
        this.on.signal(p.from, p.type, p.sdp);
      });
      ch.on('broadcast', { event: 'chat' }, ({ payload }) => {
        const p = payload as { from?: unknown; text?: unknown };
        if (typeof p?.from !== 'string' || typeof p.text !== 'string' || this.blocked.has(p.from)) return;
        const text = cleanChat(p.text);
        if (text) this.on.chat({ key: `${Date.now()}${Math.random()}`, from: p.from, text });
      });
      // Counted in the room only once its channel is up: whoever sees me
      // there offers at once, and an offer before then would be lost.
      ch.subscribe((status) => {
        if (status !== 'SUBSCRIBED' || this.room !== ch) return;
        this.roomUp = true;
        this.announce();
      });
      this.room = ch;
    }
    this.announce();
  }

  /** Out of the room, still watching the list. */
  leave() {
    this.leaveRoom();
    this.roomId = null;
    if (this.subscribed) void this.school?.untrack();
  }

  setMuted(muted: boolean) { this.muted = muted; this.announce(); }

  /** Rename or a change of clothes, while in a room. */
  updateMe(me: { name: string; look: Look }) { this.me = { ...this.me, ...me }; this.announce(); }

  signal(s: CallSignal) {
    this.room?.send({ type: 'broadcast', event: 'sig', payload: { ...s, from: this.me.id } });
  }

  /** Send a line to the room; what was sent (cleaned), or '' if nothing was. */
  say(text: string): string {
    const clean = cleanChat(text);
    if (clean && this.room) this.room.send({ type: 'broadcast', event: 'chat', payload: { from: this.me.id, text: clean } });
    return clean;
  }

  private announce() {
    if (!this.subscribed || !this.roomUp || !this.school || !this.roomId) return;
    void this.school.track({ name: this.me.name, look: this.me.look, room: this.roomId, muted: this.muted });
  }

  private leaveRoom() {
    if (this.room && supabase) void supabase.removeChannel(this.room);
    this.room = null;
    this.roomUp = false;
  }

  disconnect() {
    this.closed = true;
    this.leaveRoom();
    if (this.school && supabase) void supabase.removeChannel(this.school);
    this.school = null;
  }
}
