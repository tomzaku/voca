import { createContext, useContext, type ReactNode } from 'react';
import type { Look } from '../../game/wardrobe';

// Who else is in Huế, for a screen inside a building — the speaking room's
// "Speak with a friend". The live connection belongs to GameWorld (the city),
// which sits inside WorldContext rather than around it, so it hands this to
// the room's content itself.

export interface LivePlayer { id: string; name: string; look: Look; friend: boolean; guest: boolean }

export interface LiveRoomApi {
  /** Everyone else walking in Huế now: friends first. */
  players: LivePlayer[];
  /** Why you can't ask anyone (you're signed out), or null. */
  blocked: ReactNode | null;
  signIn?: () => void;
  /** Leave the building and ask them to a dialogue call; their answer comes in the city. */
  askToTalk: (id: string, name: string) => void;
}

export const LiveRoomContext = createContext<LiveRoomApi | null>(null);

/** Null outside the city (no live connection), so a screen can say so. */
export const useLiveRoom = () => useContext(LiveRoomContext);
