// A voice call among a few players at once — a study room at Hai Bà Trưng —
// peer to peer (WebRTC), every pair with its own connection: a mesh. Fine for
// the handful a room holds (STUDY_ROOM_MAX); past that each browser would be
// sending its voice to too many others, and it'd want a media server.
//
// Like the two-player VoiceCall, a description goes out whole once its
// candidates are gathered (Realtime allows about ten messages a second), and
// the room's channel carries it (lib/studyRoom). Of each pair the smaller id
// offers and the other answers, so the two never offer at once. A pair that
// hasn't connected in a while, or fails, is offered again by its offerer.

import { getIceServers } from './turnApi';

export type PeerLink = 'connecting' | 'connected' | 'failed';
export interface CallSignal { to: string; type: 'offer' | 'answer'; sdp: string }

const GATHER_MS = 2500;
/** Not connected by now: offer again. */
const RETRY_MS = 15000;
const MAX_TRIES = 4;

interface Peer {
  pc: RTCPeerConnection;
  audio: HTMLAudioElement;
  analyser: AnalyserNode | null;
  state: PeerLink;
  tries: number;
  timer: number;
}

export class GroupCall {
  private mic: MediaStream | null = null;
  private ice: RTCIceServer[] = [];
  private ctx: AudioContext | null = null;
  private mine: AnalyserNode | null = null;
  private peers = new Map<string, Peer>();
  /** Who's in the room besides me, as last told — kept for once the mic is ready. */
  private wanted = new Set<string>();
  /** Offers that came before the mic was ready. */
  private early = new Map<string, string>();
  private ready = false;
  private closed = false;
  private muted = false;

  constructor(
    private me: string,
    private send: (s: CallSignal) => void,
    private onChange: () => void,
  ) {}

  /** Ask for the mic and connect to whoever's here. False: no mic. */
  async start(muted = false): Promise<boolean> {
    this.muted = muted;
    try {
      this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch {
      return false;
    }
    if (this.closed) { this.stopMic(); return false; }
    this.setMuted(muted);
    try {
      this.ctx = new AudioContext();
      this.mine = this.analyse(this.mic);
    } catch { /* no levels, still a call */ }
    this.ice = await getIceServers();
    if (this.closed) { this.stopMic(); return false; }
    this.ready = true;
    for (const [from, sdp] of this.early) void this.answer(from, sdp);
    this.early.clear();
    this.sync([...this.wanted]);
    return true;
  }

  /** The room's members other than me: link to newcomers, drop who's gone. */
  sync(ids: string[]) {
    this.wanted = new Set(ids.filter((id) => id !== this.me));
    if (!this.ready || this.closed) return;
    let changed = false;
    for (const id of [...this.peers.keys()]) if (!this.wanted.has(id)) { this.drop(id); changed = true; }
    for (const id of this.wanted) if (!this.peers.has(id) && this.offers(id)) { void this.offer(id); changed = true; }
    // Only on a change: the room calls this on every render.
    if (changed) this.onChange();
  }

  /** A description from someone in the room. */
  async receive(from: string, type: 'offer' | 'answer', sdp: string) {
    if (this.closed || from === this.me) return;
    if (type === 'offer') {
      // Only the smaller id offers: anything else is noise.
      if (this.offers(from)) return;
      if (!this.ready) { this.early.set(from, sdp); return; }
      await this.answer(from, sdp);
    } else {
      const p = this.peers.get(from);
      if (!p || p.pc.signalingState !== 'have-local-offer') return;
      try { await p.pc.setRemoteDescription({ type: 'answer', sdp }); } catch { this.set(from, 'failed'); }
    }
  }

  private offers(id: string) { return this.me < id; }

  private async offer(id: string) {
    const p = this.link(id);
    try {
      await p.pc.setLocalDescription(await p.pc.createOffer());
      await gathered(p.pc);
      if (p.pc.localDescription && this.peers.get(id) === p) this.send({ to: id, type: 'offer', sdp: p.pc.localDescription.sdp });
    } catch { this.set(id, 'failed'); }
  }

  private async answer(from: string, sdp: string) {
    // A fresh offer replaces whatever we had with them: they've started over.
    this.drop(from);
    const p = this.link(from);
    try {
      await p.pc.setRemoteDescription({ type: 'offer', sdp });
      await p.pc.setLocalDescription(await p.pc.createAnswer());
      await gathered(p.pc);
      if (p.pc.localDescription && this.peers.get(from) === p) this.send({ to: from, type: 'answer', sdp: p.pc.localDescription.sdp });
    } catch { this.set(from, 'failed'); }
  }

  /** A new connection to `id`, carrying my mic. */
  private link(id: string): Peer {
    const tries = (this.peers.get(id)?.tries ?? 0) + 1;
    this.drop(id);
    const pc = new RTCPeerConnection({ iceServers: this.ice });
    const audio = new Audio();
    audio.autoplay = true;
    const p: Peer = { pc, audio, analyser: null, state: 'connecting', tries, timer: 0 };
    this.peers.set(id, p);
    for (const t of this.mic?.getTracks() ?? []) pc.addTrack(t, this.mic!);
    pc.ontrack = (e) => {
      const stream = e.streams[0] ?? new MediaStream([e.track]);
      audio.srcObject = stream;
      void audio.play().catch(() => { /* autoplay held back: the next tap retries */ });
      p.analyser = this.analyse(stream);
    };
    pc.onconnectionstatechange = () => {
      if (this.peers.get(id) !== p) return;
      const s = pc.connectionState;
      if (s === 'connected') { window.clearTimeout(p.timer); this.set(id, 'connected'); }
      else if (s === 'failed') { this.set(id, 'failed'); this.retry(id, p, 0); }
      else if (s === 'disconnected' && p.state === 'connected') this.set(id, 'connecting');
    };
    this.retry(id, p, RETRY_MS);
    return p;
  }

  /** The offerer tries again if this connection hasn't come up. */
  private retry(id: string, p: Peer, after: number) {
    window.clearTimeout(p.timer);
    if (!this.offers(id) || p.tries >= MAX_TRIES) return;
    p.timer = window.setTimeout(() => {
      if (this.closed || this.peers.get(id) !== p || p.state === 'connected' || !this.wanted.has(id)) return;
      void this.offer(id);
    }, after);
  }

  private drop(id: string) {
    const p = this.peers.get(id);
    if (!p) return;
    window.clearTimeout(p.timer);
    p.pc.onconnectionstatechange = null;
    p.pc.close();
    p.audio.srcObject = null;
    this.peers.delete(id);
  }

  private set(id: string, s: PeerLink) {
    const p = this.peers.get(id);
    if (!p || p.state === s) return;
    p.state = s;
    this.onChange();
  }

  private analyse(stream: MediaStream): AnalyserNode | null {
    if (!this.ctx) return null;
    try {
      const a = this.ctx.createAnalyser();
      a.fftSize = 512;
      this.ctx.createMediaStreamSource(stream).connect(a);
      return a;
    } catch { return null; }
  }

  /** How each of us is getting on: 'connecting' until the pair's audio flows. */
  linkOf(id: string): PeerLink { return this.peers.get(id)?.state ?? 'connecting'; }

  /** How loud each is right now, 0–1 — `me` for my own mic (0 while muted). */
  levels(): Map<string, number> {
    const out = new Map<string, number>();
    const buf = new Uint8Array(512);
    const level = (a: AnalyserNode | null) => {
      if (!a) return 0;
      a.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < a.fftSize; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
      return Math.sqrt(sum / a.fftSize);
    };
    out.set(this.me, this.muted ? 0 : level(this.mine));
    for (const [id, p] of this.peers) out.set(id, p.state === 'connected' ? level(p.analyser) : 0);
    return out;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    for (const t of this.mic?.getAudioTracks() ?? []) t.enabled = !muted;
    // A tap is a gesture: let held-back audio and the level meter start.
    void this.ctx?.resume().catch(() => {});
    for (const p of this.peers.values()) void p.audio.play().catch(() => {});
  }

  private stopMic() { for (const t of this.mic?.getTracks() ?? []) t.stop(); this.mic = null; }

  close() {
    if (this.closed) return;
    this.closed = true;
    for (const id of [...this.peers.keys()]) this.drop(id);
    this.stopMic();
    void this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}

/** Candidates gathered — or enough of them, after a moment. */
function gathered(pc: RTCPeerConnection) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise<void>((done) => {
    const t = window.setTimeout(finish, GATHER_MS);
    function finish() { window.clearTimeout(t); pc.removeEventListener('icegatheringstatechange', check); done(); }
    function check() { if (pc.iceGatheringState === 'complete') finish(); }
    pc.addEventListener('icegatheringstatechange', check);
  });
}
