import Phaser from 'phaser';
import { REACTION_MS, STICKERS, stickerPixels, type Gesture } from './reactions';

// The sticker over a buddy who reacts: it pops up, moves the way its gesture
// does — a palm waving, hands clapping, a heart beating — and lets a few small
// pieces fly: hearts, notes, sparks, petals.

/** Game pixels to each of a sticker's own. */
const PX = 2;

/** The bits that fly off, and their colours. */
const BITS: Partial<Record<Gesture, { rows: readonly string[]; colors: readonly string[] }>> = {
  heart: { rows: ['.#.#.', '#####', '#####', '.###.', '..#..'], colors: ['#f0506e', '#ff9db0'] },
  dance: { rows: ['..##.', '..#.#', '..#..', '###..', '##...'], colors: ['#a874f0', '#5cc8e8', '#ffd666'] },
  clap: { rows: ['..#..', '..#..', '#####', '..#..', '..#..'], colors: ['#ffe27a', '#ffffff'] },
  agree: { rows: ['..#..', '..#..', '#####', '..#..', '..#..'], colors: ['#8fe3cf', '#ffe27a'] },
  flower: { rows: ['.##.', '####', '###.', '.#..'], colors: ['#f183b4', '#ffc6de'] },
};

/** A picture as a texture, drawn once. */
function texture(scene: Phaser.Scene, key: string, w: number, h: number, pixels: { x: number; y: number; color: string }[]): string {
  if (!scene.textures.exists(key)) {
    const canvas = scene.textures.createCanvas(key, w, h);
    if (canvas) {
      for (const { x, y, color } of pixels) { canvas.context.fillStyle = color; canvas.context.fillRect(x, y, 1, 1); }
      canvas.refresh();
      canvas.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }
  return key;
}

function stickerTexture(scene: Phaser.Scene, g: Gesture, pose: 'rows' | 'alt'): string {
  const rows = STICKERS[g][pose] ?? STICKERS[g].rows;
  return texture(scene, `sticker-${g}-${pose}`, rows[0].length + 2, rows.length + 2, stickerPixels(STICKERS[g], rows));
}

/** The sticker, its foot at the container's origin. The caller places it and
 *  takes it down; `still` leaves out every movement. */
export function reactionSticker(scene: Phaser.Scene, g: Gesture, still: boolean): Phaser.GameObjects.Container {
  const icon = scene.add.image(0, 0, stickerTexture(scene, g, 'rows')).setOrigin(0.5, 1).setScale(PX);
  const box = scene.add.container(0, 0, [icon]);
  if (still) return box;

  box.setScale(0.3);
  scene.tweens.add({ targets: box, scale: 1, duration: 240, ease: 'back.out' });
  const move = (config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'targets'>) => scene.tweens.add({ targets: icon, yoyo: true, ease: 'sine.inOut', ...config });
  switch (g) {
    case 'wave': move({ angle: { from: -16, to: 16 }, duration: 170, repeat: 3, onComplete: () => icon.setAngle(0) }); break;
    case 'dance': move({ angle: { from: -10, to: 10 }, duration: 220, repeat: 3, onComplete: () => icon.setAngle(0) }); move({ y: -5, duration: 110, repeat: 7 }); break;
    case 'clap': {
      const alt = stickerTexture(scene, g, 'alt'), together = stickerTexture(scene, g, 'rows');
      let n = 0;
      const clap = scene.time.addEvent({ delay: 130, repeat: 9, callback: () => icon.setTexture(n++ % 2 ? together : alt) });
      icon.once(Phaser.GameObjects.Events.DESTROY, () => clap.remove());
      break;
    }
    case 'agree': move({ y: { from: 6, to: -5 }, duration: 210, repeat: 2, ease: 'quad.out' }); break;
    case 'disagree': move({ y: { from: -6, to: 4 }, duration: 210, repeat: 2, ease: 'quad.in' }); break;
    case 'heart': move({ scale: PX * 1.2, duration: 150, repeat: 3, repeatDelay: 90 }); break;
    case 'flower': move({ angle: { from: -9, to: 9 }, duration: 320, repeat: 1, onComplete: () => icon.setAngle(0) }); break;
  }

  const bits = BITS[g];
  if (bits) {
    const { rows, colors } = bits, h = icon.displayHeight;
    for (let i = 0; i < 6; i++) {
      const color = colors[i % colors.length];
      const key = texture(scene, `bit-${g}-${i % colors.length}`, rows[0].length, rows.length,
        rows.flatMap((row, y) => [...row].flatMap((c, x) => (c === '#' ? [{ x, y, color }] : []))));
      // Out to either side in turn and up, one after another; petals fall.
      const side = i % 2 ? 1 : -1, reach = 20 + (i * 7) % 14;
      const bit = scene.add.image(side * 10, -h / 2, key).setScale(PX).setAlpha(0);
      box.addAt(bit, 0);
      scene.tweens.add({
        targets: bit, x: side * reach, y: g === 'flower' ? 6 - (i * 5) % 12 : -h - 4 - (i * 9) % 16,
        alpha: { from: 1, to: 0 }, angle: side * 25,
        delay: 120 + i * (REACTION_MS / 8), duration: 750, ease: 'quad.out',
      });
    }
  }
  return box;
}
