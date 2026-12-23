import Phaser from 'phaser';
import type { Gesture } from './reactions';
import { WARDROBE_KEY, lookLayers, type Look } from './wardrobe';
import { WARDROBE_FRAME, WARDROBE_URL, wardrobeCell } from './wardrobeAtlas';

// Your buddy, dressed: the wardrobe's layers (body, back, hair, face, hat) stacked in one
// container. Only the body runs an animation; every other layer copies its
// frame as it changes, so a hat can never drift a frame off its head.
// Origin is the feet, like the villager sprites it stands in for.

export type Clip = 'idle' | 'walk';
/** Which way the buddy faces: in profile (mirrored for left), towards the
 *  camera, or away from it. */
export type View = 'side' | 'front' | 'back';
const CLIP_FRAMES: Record<Clip, number> = { idle: 9, walk: 8 };
const CLIP_RATE: Record<Clip, number> = { idle: 7, walk: 10 };
const VIEW_SUFFIX: Record<View, string> = { side: '', front: 'Front', back: 'Back' };
/** The atlas's name for a clip seen from a view: `idle`, `walkFront`… */
const clipName = (clip: Clip, view: View) => `${clip}${VIEW_SUFFIX[view]}`;
/** The clips in the order the sheet has them. */
const SHEET_CLIPS = (['side', 'front', 'back'] as const).flatMap((view) =>
  (['idle', 'walk'] as const).map((clip) => ({ name: clipName(clip, view), frames: CLIP_FRAMES[clip] })));

/** Queue the wardrobe sheet (call from a scene's preload). */
export function loadWardrobe(scene: Phaser.Scene): void {
  if (scene.textures.exists(WARDROBE_KEY)) return;
  scene.load.image(WARDROBE_KEY, WARDROBE_URL);
}

/** Cut a layer's frames out of the sheet the first time someone wears it —
 *  there are some 19,000 in all, and a street of people wears a few hundred. */
function cutLayer(scene: Phaser.Scene, layer: string): void {
  const texture = scene.textures.get(WARDROBE_KEY);
  if (texture.has(`${layer}-idle-0`)) return;
  let n = 0;
  for (const { name, frames } of SHEET_CLIPS) {
    for (let i = 0; i < frames; i++, n++) {
      const cell = wardrobeCell(layer, n);
      if (cell) texture.add(`${layer}-${name}-${i}`, 0, cell.x, cell.y, WARDROBE_FRAME, WARDROBE_FRAME);
    }
  }
}

function bodyAnim(scene: Phaser.Scene, layer: string, clip: Clip, view: View): string {
  const name = clipName(clip, view);
  const key = `wd-${layer}-${name}`;
  if (!scene.anims.exists(key)) {
    scene.anims.create({
      key,
      frames: Array.from({ length: CLIP_FRAMES[clip] }, (_, i) => ({ key: WARDROBE_KEY, frame: `${layer}-${name}-${i}` })),
      frameRate: CLIP_RATE[clip],
      repeat: -1,
    });
  }
  return key;
}

/** Acting out a reaction: two poses in turn, quicker for a clap. Played by the
 *  mood's own layer, over a body standing still. */
function moodAnim(scene: Phaser.Scene, layer: string, mood: Gesture): string {
  const quick = mood === 'clap';
  const key = `wd-${layer}-mood${quick ? '-quick' : ''}`;
  if (!scene.anims.exists(key)) {
    scene.anims.create({
      key,
      frames: [0, 1].map((i) => ({ key: WARDROBE_KEY, frame: `${layer}-${clipName('idle', 'front')}-${i}` })),
      frameRate: quick ? 7 : 4,
      repeat: -1,
    });
  }
  return key;
}

export class Dressed extends Phaser.GameObjects.Container {
  private layers: Phaser.GameObjects.Sprite[] = [];
  private names: string[] = [];
  private clip: Clip = 'idle';
  private view: View = 'side';
  /** The way it was last told to face: a mood turns it to the front, and this is what it goes back to. */
  private wanted: View = 'side';
  private look: Look;
  private mood?: Gesture;
  private moodTimer?: Phaser.Time.TimerEvent;
  private flipped = false;

  /** `extra`: layers drawn over the look — a keeper's prop. */
  constructor(scene: Phaser.Scene, x: number, y: number, look: Look, private extra: string[] = []) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setSize(WARDROBE_FRAME, WARDROBE_FRAME);
    this.look = look;
    this.redraw();
  }

  setLook(look: Look) {
    this.look = look;
    return this.redraw();
  }

  /** Act a reaction out for `ms`: face the camera, change expression, use the
   *  hands. Walking off hides it (the moods are drawn standing). */
  act(mood: Gesture, ms: number) {
    this.moodTimer?.remove();
    this.mood = mood;
    this.moodTimer = this.scene.time.delayedCall(ms, () => {
      this.mood = undefined;
      if (this.active) this.redraw();
    });
    return this.redraw();
  }

  destroy(fromScene?: boolean) {
    this.moodTimer?.remove();
    super.destroy(fromScene);
  }

  private redraw() {
    for (const s of this.layers) s.destroy();
    this.textureFilter();
    this.names = [...lookLayers(this.look, this.mood), ...this.extra];
    for (const name of this.names) cutLayer(this.scene, name);
    this.layers = this.names.map((name) =>
      this.scene.add.sprite(0, 0, WARDROBE_KEY, `${name}-${clipName(this.clip, this.view)}-0`).setOrigin(0.5, 1).setFlipX(this.flipped));
    this.add(this.layers);
    const body = this.layers[0];
    body.on(Phaser.Animations.Events.ANIMATION_UPDATE, (_a: Phaser.Animations.Animation, f: Phaser.Animations.AnimationFrame) => {
      this.layers.forEach((s, i) => { if (i > 0) s.setFrame(`${this.names[i]}-${clipName(this.clip, this.view)}-${f.index - 1}`); });
    });
    this.playClip(this.clip, false);
    return this;
  }

  /** Walk or stand, seen from `facing` (by default the way it already faces).
   *  `keep` leaves a clip already playing alone. */
  playClip(clip: Clip, keep = true, facing: View = this.wanted) {
    const [body] = this.layers;
    this.wanted = facing;
    const mood = clip === 'idle' ? this.mood : undefined;
    const view = mood ? 'front' : facing;
    if (keep && this.clip === clip && this.view === view && (mood || body.anims.isPlaying)) return this;
    this.clip = clip;
    this.view = view;
    if (mood) body.stop();
    else body.play(bodyAnim(this.scene, this.names[0], clip, view));
    this.layers.forEach((s, i) => { if (i > 0 || mood) s.setFrame(`${this.names[i]}-${clipName(clip, view)}-0`); });
    const acting = this.names.indexOf(`mood.${mood}`);
    if (mood && acting >= 0) this.layers[acting].play(moodAnim(this.scene, this.names[acting], mood));
    else for (const s of this.layers.slice(1)) s.stop();
    return this;
  }

  get flipX() { return this.flipped; }

  setFlipX(on: boolean) {
    this.flipped = on;
    for (const s of this.layers) s.setFlipX(on);
    return this;
  }

  private textureFilter() {
    if (this.scene.textures.exists(WARDROBE_KEY)) this.scene.textures.get(WARDROBE_KEY).setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
}
