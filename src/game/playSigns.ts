// The signs at the playground's spots — the classroom, the study rooms, the
// quiz ladder, the games — so each can be found by looking, as the skills'
// keepers can: its name on the map, a warm glow while you're in reach, and a
// "!" over it until you've opened it once (lib/worldPlayed.ts). Its "!" is
// jade: the keepers' gold one means a task from today's plan.

import Phaser from 'phaser';

/** Where each sign goes, in tiles: the foot of the thing it names, and how
 *  tall that thing stands (art px), for the "!" to clear it. */
export const PLAY_SIGNS: { game: string; x: number; y: number; tall: number }[] = [
  { game: 'classroom', x: 24.7, y: 70.1, tall: 20 },
  { game: 'study', x: 31.8, y: 70.1, tall: 20 },
  { game: 'ladder', x: 36.6, y: 70.1, tall: 20 },
  { game: 'fortune', x: 12.8, y: 48.0, tall: 20 },
  { game: 'piano', x: 52, y: 74.0, tall: 24 },
  { game: 'pool', x: 55.5, y: 74.2, tall: 18 },
  { game: 'foosball', x: 59.5, y: 74.4, tall: 18 },
  { game: 'swarm', x: 63, y: 74.4, tall: 20 },
  // Fishing's other spot is behind the stage, where a second sign would only clutter.
  { game: 'fish', x: 55, y: 61.4, tall: 18 },
  // One bus stop of the thirteen, the busy one by the walking street: enough to show there are buses.
  { game: 'bus', x: 55, y: 64.8, tall: 26 },
  { game: 'race', x: 13.5, y: 75.4, tall: 18 },
  { game: 'train', x: 18.0, y: 75.4, tall: 20 },
  // On the paddies' middle dyke, where a crossing dyke meets it.
  { game: 'rice', x: 106.5, y: 85.4, tall: 12 },
];

export interface PlaySign { game: string; x: number; y: number; ring: Phaser.GameObjects.Ellipse; mark: Phaser.GameObjects.Container }

export interface SignContext {
  scene: Phaser.Scene;
  tilePx: number;
  scale: number;
  depth: { ring: number; sign: number };
  name: (game: string) => string;
  /** The scene's own outlined text, and its bobbing "!" (bottom at 0, 0). */
  text: (text: string) => Phaser.GameObjects.Text;
  mark: () => Phaser.GameObjects.Container;
  onTap: (p: Phaser.Input.Pointer, game: string, x: number, y: number) => void;
}

export function buildPlaySigns(ctx: SignContext): PlaySign[] {
  const { scene, tilePx: k, scale, depth } = ctx;
  return PLAY_SIGNS.map(({ game, x, y, tall }) => {
    const ring = scene.add.ellipse(x * k, y * k + 2, k * 2.6, k * 0.8, 0xf0c050, 0.42).setDepth(depth.ring).setVisible(false);
    scene.tweens.add({ targets: ring, scaleX: 1.15, scaleY: 1.15, alpha: 0.2, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    const mark = scene.add.container(0, -tall * scale - 4, [ctx.mark()]);
    const root = scene.add.container(x * k, y * k, [ctx.text(ctx.name(game)), mark]).setDepth(depth.sign);
    // Tapped, you walk over, as with a keeper.
    root.setSize(k * 2.4, k * 2).setInteractive({ useHandCursor: true });
    root.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      if (p.downElement !== scene.game.canvas) return;   // a press on the HUD over the sign
      e.stopPropagation();
      ctx.onTap(p, game, x * k, y * k);
    });
    return { game, x: x * k, y: y * k, ring, mark };
  });
}
