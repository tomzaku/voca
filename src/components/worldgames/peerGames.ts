import type { MatchGame } from '../../lib/worldLive';
import type { PixelIconName } from './pixel';

export interface PeerGame { game: MatchGame; icon: PixelIconName; title: string; hint?: string }

/** Games where you practise English with the other player. */
export const LEARN_GAMES: PeerGame[] = [
  { game: 'talk', icon: 'mic', title: 'world.talkInvite', hint: 'world.talkInviteHint' },
  { game: 'duel', icon: 'sword', title: 'world.duelTitle', hint: 'world.peerHint.duel' },
  { game: 'caro', icon: 'grid', title: 'world.caroTitle', hint: 'world.peerHint.caro' },
  { game: 'caro7', icon: 'grid', title: 'world.caroBigTitle', hint: 'world.peerHint.caro7' },
  { game: 'chain', icon: 'link', title: 'world.chainTitle', hint: 'world.peerHint.chain' },
  { game: 'memory', icon: 'memory', title: 'world.memoryTitle', hint: 'world.peerHint.memory' },
  { game: 'race', icon: 'train', title: 'world.raceTitle', hint: 'world.peerHint.race' },
];

/** Games just for fun: no words involved. */
export const FUN_GAMES: PeerGame[] = [
  { game: 'chess', icon: 'knight', title: 'world.chessTitle' },
  { game: 'tienlen', icon: 'fan', title: 'world.tlTitle' },
  { game: 'oan', icon: 'stones', title: 'world.oanTitle' },
  { game: 'poker', icon: 'cards', title: 'world.pokerTitle' },
  { game: 'sea', icon: 'ship', title: 'world.seaTitle' },
  { game: 'pool', icon: 'eightball', title: 'world.poolTitle' },
  { game: 'rooftop', icon: 'flag', title: 'world.rooftopTitle' },
  { game: 'swarm', icon: 'bolt', title: 'world.swarmTitle' },
  { game: 'guard', icon: 'gate', title: 'world.guardTitle' },
];

/** The duo games on offer when you tap another player — a few, so each can
 *  be made good rather than many half-done (chosen 2026-12-21). The others
 *  stay defined above, so an invite from an older app still opens; to bring
 *  one back, add it here. */
const OFFERED: MatchGame[] = ['talk', 'duel', 'caro', 'chain'];
export const OFFERED_LEARN = LEARN_GAMES.filter((g) => OFFERED.includes(g.game));
export const OFFERED_FUN = FUN_GAMES.filter((g) => OFFERED.includes(g.game));

/** Every game two players can play, by its id. */
export const PEER_GAMES = Object.fromEntries([...LEARN_GAMES, ...FUN_GAMES].map((g) => [g.game, g])) as Record<MatchGame, PeerGame>;
