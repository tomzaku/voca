// Christmas over Huế: snow on the lawns, roofs and treetops (painted by
// scripts/hue/snow.mjs) and more of it falling, strings of coloured bulbs over
// the walks, a few star lanterns — the ông sao Vietnamese parishes hang for
// Christmas — by the landmarks in STARRED, a little fir and a snowman at each keeper's, two
// great trees (the market square, and the riverside by Trường Tiền), and now
// and then Santa's sleigh crossing the sky.
//
// The other season's decorations are festiveDecor.ts; both go up and come
// down through the same handle.

import Phaser from 'phaser';
import { canvasTexture, type FestiveContext, type FestiveDecor } from './festiveDecor';

/** The snow's two textures, once loaded: on the ground, and over the roofs. */
export interface SnowLayers { ground: string; over: string }

/** Where the great trees stand: the foot of each, in tiles. */
export const GREAT_TREES = [{ x: 57.5, y: 73.2 }, { x: 80.2, y: 64.5 }];
/** The landmarks with star lanterns by their names. Only a few, far apart: at every one, they were all you saw. */
const STARRED = new Set(['ngoMon', 'saigonMorin', 'gaHue']);
/** How much of a great tree's foot is drawn under the buddy, in art px: past it you walk behind. */
const FOOT = 13;
const BULBS = [0xff4d4d, 0xffd23f, 0x4dd2ff, 0x5fe07a, 0xff7af0];
const NIGHT = 0x8890b0;

type Px = (x: number, y: number, w: number, h: number, col: string) => void;
const pen = (c: CanvasRenderingContext2D): Px => (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

/** A fir of `tiers` skirts filling w × h: light from the left, snow along each skirt, baubles on them. */
function drawFir(px: Px, w: number, top: number, h: number, tiers: number) {
  const mid = w / 2, th = h / tiers;
  for (let t = 0; t < tiers; t++) {
    const wide = (mid - 1) * (0.4 + 0.6 * ((t + 1) / tiers)), from = Math.round(top + t * th - (t ? th * 0.3 : 0)), to = Math.round(top + (t + 1) * th);
    for (let y = from; y < to; y++) {
      const k = (y - from + 1) / (to - from), half = Math.max(1, Math.round(wide * (0.22 * (t ? 1 : 0) + (1 - 0.22 * (t ? 1 : 0)) * k)));
      px(mid - half, y, half * 2, 1, '#1f6b42');
      px(mid - half, y, Math.ceil(half * 0.7), 1, '#2f8a52');
      px(mid + Math.floor(half * 0.5), y, Math.ceil(half * 0.5), 1, '#154d33');
      // Needles, so it isn't a flat cone.
      for (let x = mid - half + ((y * 3) % 5); x < mid + half; x += 5) px(x, y, 1, 1, '#3aa062');
    }
    // Snow lying on the skirt's hem, uneven.
    for (let x = mid - Math.round(wide); x < mid + Math.round(wide); x++) {
      const d = (x * 7 + t * 5) % 4;
      if (d) px(x, to - 1 - (d === 3 ? 1 : 0), 1, d === 3 ? 2 : 1, '#f4f9ff');
    }
  }
}

function makeTextures(scene: Phaser.Scene) {
  // A soft light, white to be tinted: bright in the middle, gone by its edge.
  canvasTexture(scene, 'xmas-glow', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });
  scene.textures.get('xmas-glow').setFilter(Phaser.Textures.FilterMode.LINEAR);
  // The great tree, 56×72: five skirts, gold garlands, baubles, a star, and presents round the foot.
  canvasTexture(scene, 'xmas-tree', 56, 72, (c) => {
    const px = pen(c);
    px(25, 62, 6, 8, '#5a3a24'); px(25, 62, 2, 8, '#7a5234');
    drawFir(px, 56, 7, 56, 5);
    for (const [y, half] of [[21, 8], [32, 12], [43, 17], [54, 21]]) {
      for (let x = -half; x <= half; x++) px(28 + x, y + Math.round(3 * (1 - (x / half) ** 2)), 1, 1, x % 3 ? '#ffcf3f' : '#fff1b8');
    }
    const balls = ['#e0342c', '#ffcf3f', '#3f8ff0', '#f6f1e4', '#d64fb0'];
    [[27, 14], [23, 27], [32, 28], [19, 38], [28, 39], [37, 38], [15, 49], [23, 50], [32, 50], [41, 49], [12, 59], [20, 60], [35, 60], [43, 59]]
      .forEach(([x, y], i) => { px(x, y, 3, 3, balls[i % balls.length]); px(x, y, 1, 1, '#ffffff'); });
    // The star.
    px(27, 0, 2, 9, '#ffd23f'); px(24, 3, 8, 2, '#ffd23f'); px(25, 5, 6, 1, '#ffd23f'); px(27, 3, 2, 2, '#fff6c8');
    // Presents.
    for (const [x, w, h, col, tie] of [[11, 10, 7, '#d42a2a', '#ffcf3f'], [33, 9, 8, '#2f5fd0', '#f6f1e4'], [20, 7, 5, '#2e9a4e', '#ffcf3f'], [42, 7, 5, '#f2c230', '#d42a2a']] as const) {
      px(x, 72 - h, w, h, col); px(x + Math.floor(w / 2), 72 - h, 1, h, tie); px(x, 72 - Math.ceil(h / 2), w, 1, tie);
      px(x + Math.floor(w / 2) - 1, 71 - h, 3, 1, tie);
    }
  });
  // A little fir in a red pot.
  canvasTexture(scene, 'xmas-fir', 16, 24, (c) => {
    const px = pen(c);
    drawFir(px, 16, 3, 16, 3);
    px(7, 0, 2, 4, '#ffd23f'); px(6, 1, 4, 1, '#ffd23f');
    for (const [x, y, col] of [[7, 8, '#e0342c'], [4, 12, '#ffcf3f'], [10, 12, '#3f8ff0'], [3, 17, '#d64fb0'], [7, 16, '#ffcf3f'], [11, 17, '#e0342c']] as const) px(x, y, 2, 2, col);
    px(5, 19, 6, 5, '#b8262a'); px(4, 19, 8, 1, '#e0453f');
  });
  // A snowman: scarf, hat, carrot, stick arms.
  canvasTexture(scene, 'xmas-snowman', 16, 20, (c) => {
    const px = pen(c);
    px(4, 11, 8, 9, '#f4f9ff'); px(3, 13, 10, 6, '#f4f9ff'); px(11, 13, 2, 6, '#cddcf0'); px(4, 19, 8, 1, '#cddcf0');
    px(5, 5, 6, 6, '#f4f9ff'); px(10, 6, 1, 5, '#cddcf0');
    px(4, 4, 8, 1, '#1c1c26'); px(5, 0, 6, 4, '#2a2a36'); px(5, 3, 6, 1, '#d42a2a');
    px(6, 6, 1, 1, '#1c1c26'); px(9, 6, 1, 1, '#1c1c26'); px(7, 8, 3, 1, '#f08c38');
    px(4, 10, 8, 2, '#d42a2a'); px(10, 11, 2, 4, '#d42a2a');
    px(7, 14, 1, 1, '#1c1c26'); px(7, 17, 1, 1, '#1c1c26');
    px(0, 12, 3, 1, '#5a3a24'); px(0, 11, 1, 1, '#5a3a24'); px(13, 12, 3, 1, '#5a3a24'); px(15, 11, 1, 1, '#5a3a24');
  });
  // A five-pointed star lantern in red paper, gold ribs, on a cord.
  canvasTexture(scene, 'xmas-star', 15, 18, (c) => {
    const px = pen(c);
    px(7, 0, 1, 3, '#c98f12');
    [[7, 1], [7, 1], [6, 3], [6, 3], [5, 5], [0, 15], [1, 13], [2, 11], [3, 9], [3, 9], [2, 11], [2, 4], [1, 4]]
      .forEach(([x, w], i) => px(x, 3 + i, w, 1, i < 5 ? '#ff5a4a' : '#e0342c'));
    px(9, 14, 4, 1, '#e0342c'); px(10, 15, 4, 1, '#e0342c');
    px(7, 5, 1, 8, '#ffcf3f'); px(4, 9, 7, 1, '#ffcf3f'); px(6, 8, 3, 3, '#fff1b8');
    px(1, 16, 1, 2, '#ffcf3f'); px(13, 16, 1, 2, '#ffcf3f');
  });
  // Santa in his sleigh behind two reindeer, flying to the right.
  canvasTexture(scene, 'xmas-sleigh', 72, 24, (c) => {
    const px = pen(c);
    px(3, 12, 20, 7, '#c0262a'); px(1, 9, 4, 8, '#c0262a'); px(21, 14, 4, 5, '#c0262a'); px(3, 12, 20, 1, '#ffcf3f'); px(1, 8, 4, 1, '#ffcf3f');
    px(2, 21, 24, 1, '#ffcf3f'); px(26, 19, 1, 2, '#ffcf3f'); px(6, 19, 1, 2, '#c98f12'); px(19, 19, 1, 2, '#c98f12');
    px(4, 5, 8, 7, '#8a5a34'); px(5, 4, 5, 1, '#8a5a34'); px(6, 6, 3, 2, '#a87848');                      // the sack
    px(13, 7, 7, 6, '#d42a2a'); px(13, 11, 7, 1, '#1c1c26'); px(19, 9, 4, 2, '#d42a2a'); px(23, 9, 1, 2, '#f6f1e4');   // Santa
    px(14, 3, 5, 4, '#f0c8a0'); px(14, 5, 6, 3, '#f6f1e4'); px(17, 4, 1, 1, '#1c1c26'); px(13, 2, 7, 1, '#f6f1e4');
    px(14, 0, 4, 2, '#d42a2a'); px(12, 0, 2, 2, '#f6f1e4');
    px(24, 11, 44, 1, '#c98f12');                                                                           // the reins
    for (const [x, y] of [[33, 1], [53, 0]]) {
      px(x, y + 9, 12, 5, '#8a5a34'); px(x, y + 13, 12, 1, '#6a4224'); px(x - 1, y + 8, 2, 2, '#f6f1e4');
      px(x + 10, y + 5, 3, 6, '#8a5a34'); px(x + 11, y + 4, 5, 4, '#9a6a40'); px(x + 13, y + 5, 1, 1, '#1c1c26');
      px(x + 16, y + 6, 1, 1, x > 40 ? '#ff3b3b' : '#1c1c26');                                             // Rudolph leads
      px(x + 11, y, 1, 4, '#d8b878'); px(x + 13, y + 1, 1, 3, '#d8b878'); px(x + 10, y + 1, 1, 1, '#d8b878'); px(x + 14, y + 1, 1, 1, '#d8b878');
      px(x - 2, y + 14, 3, 1, '#6a4224'); px(x + 1, y + 14, 1, 3, '#6a4224'); px(x + 10, y + 14, 3, 1, '#6a4224'); px(x + 12, y + 15, 2, 1, '#6a4224');
      px(x + 9, y + 9, 1, 5, '#d42a2a');
    }
  });
}

/** Puts Christmas up. `snow` is its map layers; without them (offline, say) the rest still goes up. */
export function buildChristmas(ctx: FestiveContext, snow: SnowLayers | null): FestiveDecor {
  const { scene, tilePx: k, scale, depth } = ctx;
  makeTextures(scene);
  const objs: Phaser.GameObjects.GameObject[] = [];
  const timers: Phaser.Time.TimerEvent[] = [];
  const mine = new Set<Phaser.GameObjects.Sprite | Phaser.GameObjects.Image>();
  /** Bulbs' glows: only by night, and twinkling a third at a time. */
  const glows: Phaser.GameObjects.Image[] = [];
  let night = ctx.night;

  const glow = (x: number, y: number, r: number, color: number, alpha: number) => {
    const g = scene.add.image(x, y, 'xmas-glow').setDisplaySize(r * 2, r * 2).setTint(color).setAlpha(alpha).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth.over + 0.5).setVisible(night);
    glows.push(g);
    objs.push(g);
  };
  const tinted = <T extends Phaser.GameObjects.Image>(o: T): T => {
    objs.push(o);
    mine.add(o);
    ctx.tinted.push(o);
    if (night) o.setTint(NIGHT);
    return o;
  };

  // The snow lies just over the ground pictures, so the night veil dims it
  // with them; the caps sit on the roofs (the detail patches' too, at +0.01), over the buddy, and take the tint.
  if (snow) {
    objs.push(scene.add.image(0, 0, snow.ground).setOrigin(0, 0).setScale(scale).setDepth(-0.25));
    tinted(scene.add.image(0, 0, snow.over).setOrigin(0, 0).setScale(scale).setDepth(depth.glow + 0.015));
  }

  // Strings of bulbs over the walks, where Tết hangs its lanterns.
  const PER_STRING = 11, SPACING = k * 0.8, GAP = k * 3.2, span = SPACING * (PER_STRING + 1);
  let n = 0;
  for (const s of ctx.strolls) {
    const x0 = Math.min(s.x, s.to), x1 = Math.max(s.x, s.to), y = s.y - k * 2.2;
    for (let start = x0; start + span <= x1; start += span + GAP) {
      if (ctx.avoid.some((a) => start < a.x1 * k && start + span > a.x0 * k && y > a.y0 * k - k && y < a.y1 * k + k)) continue;
      const cord = scene.add.graphics().setDepth(depth.over);
      cord.lineStyle(scale, 0x1d4a34, 1).beginPath();
      const steps = PER_STRING + 1;
      for (let i = 0; i <= steps; i++) {
        const x = start + SPACING * i, sag = Math.abs(Math.sin((i / steps) * Math.PI * 2)) * k * 0.4;   // two swags
        if (i === 0) cord.moveTo(x, y); else cord.lineTo(x, y + sag);
        if (i === 0 || i === steps) continue;
        const color = BULBS[n % BULBS.length];
        objs.push(scene.add.rectangle(x, y + sag, scale * 2, scale * 3, color).setOrigin(0.5, 0).setDepth(depth.over + 0.1));
        glow(x, y + sag + scale * 1.5, scale * 9, color, 0.8);
        n++;
      }
      cord.strokePath();
      objs.push(cord);
    }
  }

  // A star lantern either side of a few landmarks' names.
  for (const { text: t, place } of ctx.labels) {
    if (!t.visible || !place || !STARRED.has(place)) continue;
    [t.x - k * 0.75, t.x + t.displayWidth + k * 0.75].forEach((x, side) => {
      const y = t.y - k * 0.55;
      const star = scene.add.image(x, y, 'xmas-star').setOrigin(0.5, 0).setScale(scale).setDepth(depth.over);
      objs.push(star);
      glow(x, y + 9 * scale, 18 * scale, 0xff8a3a, 0.65);
      if (!ctx.calm) scene.tweens.add({ targets: star, angle: { from: -6, to: 6 }, duration: 1700 + side * 260, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
  }

  // A fir one side of each keeper and a snowman the other, by turns.
  ctx.keepers.forEach((d, i) => {
    const flip = i % 2 ? -1 : 1;
    tinted(scene.add.image(d.x - flip * 1.35 * k, d.y + k * 0.4, 'xmas-fir').setOrigin(0.5, 1).setScale(scale).setDepth(depth.ground));
    tinted(scene.add.image(d.x + flip * 1.35 * k, d.y + k * 0.4, 'xmas-snowman').setOrigin(0.5, 1).setScale(scale).setDepth(depth.ground));
    glow(d.x - flip * 1.35 * k, d.y - k * 0.5, scale * 16, 0xffd98a, 0.5);
  });

  // The great trees: the foot under you, the rest over, so you can walk
  // before one and behind it.
  for (const { x, y } of GREAT_TREES) {
    const w = 56, h = 72, left = x * k - (w / 2) * scale, top = y * k - h * scale;
    const at = (px: number, py: number) => [left + px * scale, top + py * scale] as const;
    tinted(scene.add.image(left, top, 'xmas-tree').setOrigin(0, 0).setScale(scale).setCrop(0, h - FOOT, w, FOOT).setDepth(depth.ground));
    tinted(scene.add.image(left, top, 'xmas-tree').setOrigin(0, 0).setScale(scale).setCrop(0, 0, w, h - FOOT).setDepth(depth.over));
    glow(...at(28, 4), scale * 18, 0xffe08a, 0.9);
    [[28, 16], [21, 23], [34, 24], [17, 34], [25, 36], [33, 35], [40, 33], [12, 45], [20, 47], [29, 47], [37, 46], [44, 44], [9, 56], [17, 58], [26, 58], [36, 58], [46, 56]]
      .forEach(([px, py], i) => glow(...at(px, py), scale * 6, BULBS[i % BULBS.length], 0.9));
  }

  if (!ctx.calm) {
    // Twinkle: one timer for every bulb, rather than a tween each.
    let beat = 0;
    const full = glows.map((g) => g.alpha);
    timers.push(scene.time.addEvent({
      delay: 450, loop: true, callback: () => {
        if (!night) return;
        beat++;
        glows.forEach((g, i) => g.setAlpha(full[i] * ((i + beat) % 3 ? 1 : 0.45)));
      },
    }));

    // Snow falling through the view, near flakes bigger and faster.
    timers.push(scene.time.addEvent({
      delay: 40, loop: true, callback: () => {
        const view = scene.cameras.main.worldView;
        if (Math.random() > view.width / 1200) return;   // as thick on a phone's narrow view, not thicker
        const near = Math.random() < 0.35, size = scale * (near ? 2 : 1);
        const x = view.x + (Math.random() * 1.2 - 0.1) * view.width, y = view.y - 8;
        const p = scene.add.rectangle(x, y, size, size, 0xffffff, near ? 0.95 : 0.8).setDepth(depth.over + 2);
        const duration = (near ? 5200 : 8000) + Math.random() * 1800;
        scene.tweens.add({ targets: p, y: y + view.height * (0.6 + Math.random() * 0.5), duration, onComplete: () => p.destroy() });
        scene.tweens.add({ targets: p, x: x + (Math.random() - 0.35) * k * 2.4, duration: duration / 3, yoyo: true, repeat: 2, ease: 'sine.inOut' });
        scene.tweens.add({ targets: p, alpha: 0, delay: duration * 0.75, duration: duration * 0.25 });
      },
    }));

    // Santa, across the top of whatever you're looking at.
    const fly = () => {
      const view = scene.cameras.main.worldView, w = 72 * scale;
      const y = view.y + view.height * (0.18 + Math.random() * 0.14);
      const sleigh = scene.add.image(view.x - w, y, 'xmas-sleigh').setScale(scale).setDepth(depth.over + 4);
      const trail = scene.time.addEvent({
        delay: 70, loop: true, callback: () => {
          const s = scene.add.rectangle(sleigh.x - w / 2, sleigh.y + (Math.random() * 14 - 2) * scale, scale, scale, Math.random() < 0.5 ? 0xffe9a8 : 0xffffff).setDepth(depth.over + 3);
          scene.tweens.add({ targets: s, y: s.y + k, alpha: 0, duration: 900, onComplete: () => s.destroy() });
        },
      });
      objs.push(sleigh);
      timers.push(trail);
      scene.tweens.add({ targets: sleigh, y: y - k * 0.7, duration: 1100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      scene.tweens.add({
        targets: sleigh, x: view.right + w, duration: 9000,
        onComplete: () => {
          trail.remove();
          timers.splice(timers.indexOf(trail), 1);
          objs.splice(objs.indexOf(sleigh), 1);
          scene.tweens.killTweensOf(sleigh);
          sleigh.destroy();
        },
      });
    };
    timers.push(scene.time.delayedCall(5000, fly), scene.time.addEvent({ delay: 45_000, loop: true, callback: fly }));
  }

  return {
    launch() { /* the fireworks pads are Tết's */ },
    setNight(isNight) {
      night = isNight;
      for (const g of glows) g.setVisible(isNight);
    },
    destroy() {
      for (const t of timers) t.remove();
      for (const o of objs) {
        scene.tweens.killTweensOf(o);
        o.destroy();
      }
      for (let i = ctx.tinted.length - 1; i >= 0; i--) if (mine.has(ctx.tinted[i])) ctx.tinted.splice(i, 1);
    },
  };
}
