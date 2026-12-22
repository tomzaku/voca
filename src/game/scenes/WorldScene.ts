import Phaser from 'phaser';
import {
  WORLD_EVENTS,
  type BusRide, type ThemeId, type WorldArea, type WorldSnapshot,
} from '../types';
import { featureNodeId, type WorldFeature } from '../features';
import { Dressed, loadWardrobe } from '../dressed';
import { KEEPER_DRESS, keeperSpriteRow, propLayers } from '../keeperLooks';
import { VENDOR_DRESS } from '../vendors';
import { RIDE_SCALE, RIDE_SPEED, RIDE_VIEWS, SEAT, SEAT_FACING, drawBus, drawRide, drawRideFront, type Ride, type RideView } from '../vehicles';
import type { Look } from '../wardrobe';
import { REACTION_ICONS, REACTION_MS, type Gesture } from '../reactions';
import { t } from '../../i18n';
import { defaultMap, type DetailPatch } from '../maps';
import { worldPalette, FONT, type WorldPalette } from '../palette';
import {
  buddySpec, type BuddyLook, type BuddySpec,
  VILLAGERS_KEY, loadVillagers, villagerAnim, keeperLookFor,
  KEEPERS_KEY, loadKeepers, keeperAnim,
  type BuddyDir, type VillagerLook,
} from '../textures';
import { tourOrder, TOUR_STOP_MS } from '../busTour';
import { buildFestive, type FestiveContext, type FestiveDecor } from '../festiveDecor';
import { buildChristmas, GREAT_TREES, type SnowLayers } from '../christmasDecor';
import type { Season } from '../../lib/festive';
import { buildPlaySigns, type PlaySign } from '../playSigns';
import { buildExtras, EXTRA_PLAYS, FIREWORKS_PADS, STAGE_AREA, STAGE_CAST } from '../worldExtras';

export interface WorldSceneData {
  /** Walking, or riding a bicycle or a xích lô (game/vehicles.ts). */
  ride?: Ride;
  /** The keepers you walk up to — one per skill, and one for your
   *  collections. Static for the game's life. */
  features: WorldFeature[];
  /** The sprite that walks the map: companion animal or hero look. */
  look: BuddyLook;
  /** What your buddy wears — chosen at the tailor's (src/game/wardrobe.ts). */
  dress: Look;
  stage: number;
  buddyName: string;
  /** Device pixel ratio: the canvas renders at native res, the camera zooms by
   *  this factor, and text rasterizes at this resolution — all to stay sharp. */
  dpr: number;
  /** Phones and low-memory devices: at most {@link LITE_PATCHES} high-detail
   *  patches on the GPU at once (the rest of the map at 1×), dropped as the
   *  buddy walks away. All 18 at once is ~120 MB — enough to stutter, or lose
   *  the WebGL context, on iOS Safari. */
  lite?: boolean;
  /** What the city shows of the learner's progress (see buildProgress). */
  progress: WorldProgress;
}

/** The learner's progress, as the city shows it: every mastered word floats
 *  a lantern on the river. */
export interface WorldProgress {
  mastered: number;
}

const SPEED = 360;      // buddy speed, px/s
/** How far the camera closes on the buddy in one 60 fps frame. Phaser applies
 *  a follow lerp per frame, not per second, so update() rescales it by the
 *  frame's length: at 30 fps (an iPhone in Low Power Mode, or warm) a fixed
 *  0.12 lets the camera trail twice as far, then lurch back when frames
 *  recover — the walk reads as laggy though the buddy's own speed is right. */
const FOLLOW_LERP = 0.12;
/** Every player's buddy, yours and others', is drawn at one size. */
const PLAYER_SCALE = 1.3;
const BUS_SPEED = 520;   // the bus, px/s
const REACH = 110;      // distance at which a building "opens"
const PLACE_REACH = 170; // a named place lights up, and tells its story, from a little further
/** A place name at rest — hidden, so the map stays clear — and lit, once
 *  you're there. A label without a place to tell keeps a quiet sign. */
const LABEL_REST = 0;
const SIGN_REST = 0.55;
const LABEL_LIT = '#f0c050';
const SCALE = 2;        // 16px Sunnyside art drawn 2× → 32px on-screen tiles
const SAMPAN_KEY = 'ambient-sampan';
/** Where mist drifts over Ngự Bình, in tiles (scripts/hue/hills.mjs: NGU_BINH). */
const NGU_BINH_MIST = { x0: 46, y0: 83, x1: 68, y1: 91 };
const NIGHT_TINT = 0x8d92c4; // dims the day-lit tile art in dark mode

/**
 * The map's painted layers in draw order, bottom first, with the two prop
 * layers sitting exactly where the source room had them — `Assets_2` behind the
 * forest, `Assets_1` in front of the buildings. Anything missing from the
 * template is skipped, so older templates still load.
 */
const WORLD_LAYERS = [
  'sea', 'clouds_02', 'land', 'paths', 'shadows', 'decoration_01',
  'Assets_2', 'forest', 'building', 'fences', 'decoration_02', 'decoration_03',
  'Assets_1', 'cloud_shadow', 'clouds_01',
] as const;
const PROP_LAYERS = new Set<string>(['Assets_1', 'Assets_2']);
const PROPS_KEY = 'world-props';

// Depths. Everything the template paints lives below NIGHT, so one veil dims
// the whole world; the buddy and the station markers sit above it.
const DEPTH_STEP = 10;
const DEPTH_SCENERY = WORLD_LAYERS.length * DEPTH_STEP;   // legacy meta windmills/animals
const DEPTH_NIGHT = DEPTH_SCENERY + 5;
/** Lights that shine through the night veil (still under stations/buddy). */
const DEPTH_LIGHTS = DEPTH_NIGHT + 1;
const DEPTH_STATIONS = DEPTH_NIGHT + 10;
const DEPTH_MARK = DEPTH_STATIONS + 5;
const DEPTH_BUDDY = DEPTH_STATIONS + 10;
/** A painted map's upper layer — roofs and crowns the buddy walks behind. */
const DEPTH_OVER = DEPTH_BUDDY + 5;

/**
 * User zoom steps. All are multiples of 0.5 on purpose: the art is 16px drawn
 * at SCALE 2, so half-steps keep every source pixel a whole number of screen
 * pixels and the pixel art stays crisp. 0.5 shows the island; 3 is nose-to-nose
 * with a villager.
 */
/** High-detail patches a lite device keeps at once: 2×2 covers a phone's view
 *  at 1× zoom. Each is ~13 MB of GPU texture (ground + over). */
const LITE_PATCHES = 4;
/** How often (ms) the scene looks at what the camera sees: which patches to
 *  stream in or drop, and which ambient animations to pause off-screen. */
const SWEEP_MS = 250;

/** One part of a painted map: the 1× crops of the whole-map images that draw
 *  it, and — streamed in near the camera — its own high-detail images, which
 *  hide the crops while they're up. Rects in map px. */
interface PatchSlot {
  patch?: DetailPatch;
  x: number; y: number; w: number; h: number;
  base: Phaser.GameObjects.Image[];
  detail: Phaser.GameObjects.Image[] | null;
  loading: boolean;
}

/** Each patch's rect in map px: from its corner to the next patch's along each
 *  axis, or to the map's edge. */
/** An image the browser has finished decoding, off the main thread. */
function decodedImage(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  return img.decode().then(() => img);
}

const nextFrame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/** One GPU upload a frame, across every patch: a 1280² texture is 5–18 ms of
 *  main thread even decoded, and patches arriving together each waiting for
 *  "the next frame" all woke in the same one — four of them, a 60 ms hitch. */
let uploadTurn = Promise.resolve();
const nextUploadFrame = () => (uploadTurn = uploadTurn.then(nextFrame));

function patchRects(patches: DetailPatch[], mapW: number, mapH: number) {
  const xs = [...new Set(patches.map((p) => p.x))].sort((a, b) => a - b);
  const ys = [...new Set(patches.map((p) => p.y))].sort((a, b) => a - b);
  const next = (v: number, all: number[], edge: number) => all.find((a) => a > v) ?? edge;
  return patches.map((p) => ({
    x: p.x, y: p.y,
    w: Math.min(next(p.x, xs, mapW), mapW) - p.x,
    h: Math.min(next(p.y, ys, mapH), mapH) - p.y,
  }));
}

export const ZOOM_STEPS = [0.5, 1, 1.5, 2, 2.5, 3] as const;
const DEFAULT_ZOOM_INDEX = 1;   // 1×

interface KeeperNode {
  /** featureNodeId of the keeper — what WORLD_EVENTS.near reports. */
  id: string;
  x: number;
  y: number;
  root: Phaser.GameObjects.Container;
  /** A warm glow on the ground at their feet, lit while the buddy is in reach. */
  ring: Phaser.GameObjects.Ellipse;
  /** The skill they keep, and the "!" over their head while it has a plan
   *  task waiting (setQuests). */
  feature: string;
  mark: Phaser.GameObjects.Container;
}

interface MapMeta {
  spawn: { x: number; y: number };
  doors: { x: number; y: number }[];
  /** `place`: the id of the place's story, for the labels that have one. */
  labels: { x: number; y: number; text: string; theme: ThemeId; hidden?: boolean; place?: string }[];
  windmills: { x: number; y: number }[];
  animals: { x: number; y: number; kind: string }[];
  /** Where the keepers stand. */
  slots: MapSlot[];
  /** Where the flag flies, at the top of Kỳ Đài's pole. */
  flag: { x: number; y: number } | null;
  /** Searchlights behind Ngọ Môn: where each stands, and its lean from
   *  straight up in degrees. */
  searchlights: { x: number; y: number; angle: number }[];
  /** Lantern spots on the water, in the order they fill. */
  lanterns: { x: number; y: number }[];
  /** Ambient life: paths people stroll along (from x to `to`), temple
   *  burners' smoke, the fountain's spray. */
  strolls: { x: number; y: number; to: number }[];
  smokes: { x: number; y: number }[];
  sprays: { x: number; y: number }[];
  /** Farmers at work in the rice paddies. */
  farmers: { x: number; y: number }[];
  /** Where the Focus Zone is offered (Ngự Bình). */
  focus: { x: number; y: number }[];
  /** The playground's games, where they're played. */
  plays: { game: string; x: number; y: number }[];
  /** The bus stops, in order: where the bus halts (on the road), where the
   *  shelter stands (`sx, sy`), and their place's story id. */
  busStops: { place: string; x: number; y: number; sx: number; sy: number }[];
  /** The food market's stalls: where to stand, the story of its first dish
   *  (and its vendor's look), and all its dishes' stories, comma-separated. */
  stalls: { place: string; dishes: string; x: number; y: number }[];
}

interface MapSlot {
  x: number;
  y: number;
  slot: number;
  /** Feature slots only: the feature id this building is for. Without it,
   *  features fill the slots in list order. */
  feature?: string;
  /** Feature slots only: the landmark's name, shown under the page's name. */
  place?: string;
}

/** One loose scenery sprite the map's `props` object layer places. */
interface PropDef {
  /** Atlas frame prefix — frames are `${name}_0`, `${name}_1`, … */
  name: string;
  x: number;
  y: number;
  frames: number;
  fps: number;
  /** Origin as a fraction of the frame, carried over from GameMaker. */
  originX: number;
  originY: number;
  scaleX: number;
  scaleY: number;
  layer: string;
}

/** Animated scenery sprites the map places by object point: filename in
 *  public/game/props, square frame size, frame count and play rate. */
const WINDMILL = { key: 'windmill', url: 'game/props/windmill.png', frame: 112, frames: 9, rate: 12 };

/** Grazing animals: strip frame size, frame count, idle rate, draw scale, and
 *  wander speed (px/s) + roam radius (px) around their spawn point. */
const ANIMALS: Record<string, { frame: number; frames: number; rate: number; scale: number; speed: number; range: number }> = {
  chicken: { frame: 32, frames: 4, rate: 6, scale: 1.1, speed: 24, range: 100 },
  sheep:   { frame: 32, frames: 4, rate: 4, scale: 1.35, speed: 15, range: 80 },
  cow:     { frame: 32, frames: 4, rate: 4, scale: 1.6, speed: 13, range: 70 },
  pig:     { frame: 32, frames: 4, rate: 5, scale: 1.35, speed: 18, range: 80 },
  duck:    { frame: 16, frames: 4, rate: 6, scale: 1.3, speed: 22, range: 70 },
};

/**
 * The explorable world, driven entirely by a Tiled map template (see
 * src/game/maps.ts and scripts/generate-world-map.mjs for the contract):
 * tile layers paint the world, `walls` tiles block movement, and the map's
 * object layer provides the spawn point, area labels, door waypoints, and
 * station slots that collections are bound to at runtime.
 *
 * The scene owns the simulation only: movement, collision, camera, proximity.
 * It reports the nearest station on `game.events` (WORLD_EVENTS) and the React
 * shell around the canvas renders all real UI (station card, HUD, modals).
 */
export class WorldScene extends Phaser.Scene {
  static readonly KEY = 'world';

  private args!: WorldSceneData;
  private spec!: BuddySpec;
  private pal!: WorldPalette;
  private ready = false;

  /** The keepers — rebuilt on a theme switch, since their labels take its
   *  colours. Everything else the world draws is built once and left alone. */
  private stationLayer?: Phaser.GameObjects.Container;
  /** The flag and the lanterns — rebuilt whenever progress changes. Kept
   *  as a list rather than a container: a container's children are drawn at
   *  its depth, and these each need their own (the flag over the map's over
   *  layer, the lanterns over the night veil). */
  private progressItems: Phaser.GameObjects.Container[] = [];
  /** Dims the day-lit tile art in dark mode, in place of a per-layer tint
   *  (GPU tilemap layers have none) — a multiply veil over the map bounds. */
  private nightVeil?: Phaser.GameObjects.Rectangle;
  /** A painted map's lights, shown only in dark mode. */
  private nightLights?: Phaser.GameObjects.Image;
  /** The lights on roofs and eaves, over the over layer. */
  private nightOverLights?: Phaser.GameObjects.Image;
  /** Ngọ Môn's searchlight beams, sweeping the night sky. */
  private beams: Phaser.GameObjects.Graphics[] = [];
  /** Scenery that takes the night tint individually (it sits above the veil). */
  private tinted: (Phaser.GameObjects.Sprite | Phaser.GameObjects.Image)[] = [];
  /** Area labels, kept so a theme switch can recolor them in place. */
  private labels: { text: Phaser.GameObjects.Text; theme: ThemeId; place?: string }[] = [];
  /** The season's decorations while they're up (festiveDecor.ts for Tết,
   *  christmasDecor.ts); `festiveWanted` holds the switch until the scene is ready. */
  private festive?: FestiveDecor;
  private festiveUp: Season | null = null;
  private festiveWanted: Season | null = null;
  /** The market's vendors, who put Santa hats on for Christmas. */
  private vendors: { sprite: Dressed; look: Look }[] = [];
  /** The named place the buddy is at, if any (a label's `place`). */
  private litPlace: string | null = null;
  private nodes: KeeperNode[] = [];
  /** Collision grid from the map's `walls` layer, indexed [tileY][tileX]. */
  private blocked: boolean[][] = [];
  private meta!: MapMeta;
  private worldW = 0;
  private worldH = 0;
  /** On-screen size of one map tile — read from the template, not assumed. */
  private tilePx = 32;

  private buddy!: Phaser.GameObjects.Container;
  private sprite!: Dressed;
  /** What the buddy rides, and the xích lô's driver when there is one. */
  private ride: Ride = 'walk';
  private rideImage?: Phaser.GameObjects.Image;
  /** A xích lô's carriage front, over the passenger. */
  private rideFront?: Phaser.GameObjects.Image;
  private driver?: Phaser.GameObjects.Sprite;
  private wheelFrame = 0;
  private wheelClock = 0;
  /** Huế's traffic: cyclists and xích lô riding the riverside roads. */
  private traffic: { rig: Phaser.GameObjects.Container; img: Phaser.GameObjects.Image; ride: Exclude<Ride, 'walk'>; parts: Phaser.GameObjects.Components.Flip[]; x0: number; x1: number; dir: number; speed: number }[] = [];
  private facing: BuddyDir = 'down';
  /** Which way the buddy last faced side-on — riding up or down keeps it. */
  private sideLeft = false;
  /** How the ride is seen now (vehicles.ts RIDE_VIEWS). */
  private rideView: RideView = 'side';
  /** Waypoints for tap-to-walk (routed through doors across areas). */
  private route: number[][] = [];
  private targetMark!: Phaser.GameObjects.Arc;
  private nearestId: string | null = null;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: Record<'W' | 'A' | 'S' | 'D', Phaser.Input.Keyboard.Key>;

  /** Grazing animals ambling around their spawn points. */
  private animals: {
    sprite: Phaser.GameObjects.Sprite; cfg: (typeof ANIMALS)[string];
    hx: number; hy: number; tx: number; ty: number; pause: number;
  }[] = [];

  /** The map's areas (split by the doors) and which one the buddy is in. */
  private areas: WorldArea[] = [];
  private areaIndex = 0;
  /** True while a gate fade is running, so we don't retrigger mid-transition. */
  private crossing = false;
  private lastMoveEmit = 0;
  /** The painted map's parts, and where their high-detail images live. */
  private patchSlots: PatchSlot[] = [];
  private patchDir = '';
  /** When the camera was last swept (see SWEEP_MS). */
  private sweepClock = 0;
  /** What the sweep paused for being off-screen — and only that, so it never
   *  resumes something paused for its own reasons. */
  private culledTweens = new Set<Phaser.Tweens.Tween>();
  private culledSprites = new Set<Phaser.GameObjects.Sprite>();
  /** What the last `moved` said, so standing still sends nothing. */
  private lastMoved = '';

  /** Index into ZOOM_STEPS. The camera's real zoom is this × the dpr. */
  private zoomIndex = DEFAULT_ZOOM_INDEX;
  /** Finger distance when a two-finger pinch began, or 0 when not pinching. */
  private pinchStart = 0;
  private pinchZoom = 1;

  constructor() {
    super(WorldScene.KEY);
  }

  init(data: WorldSceneData) {
    this.args = data;
    this.spec = buddySpec(data.look);
  }

  preload() {
    const src = defaultMap();
    this.load.image(`tiles-${src.key}`, src.tilesetUrl);
    this.load.tilemapTiledJSON(`map-${src.key}`, src.tmjUrl);
    // 112 scenery sprites (547 frames) in one atlas — one texture, one bind.
    if (src.propsAtlasUrl && src.propsAtlasJsonUrl) this.load.atlas(PROPS_KEY, src.propsAtlasUrl, src.propsAtlasJsonUrl);
    // The whole map at 1× — what shows wherever a high-detail patch isn't
    // streamed in (see streamPatches).
    if (src.groundUrl) this.load.image(`ground-${src.key}`, src.groundUrl);
    if (src.overUrl) this.load.image(`over-${src.key}`, src.overUrl);
    if (src.nightUrl) this.load.image(`night-${src.key}`, src.nightUrl);
    if (src.nightOverUrl) this.load.image(`night-over-${src.key}`, src.nightOverUrl);
    // The high-detail patches' list; their images stream in as they're needed.
    if (src.detailUrl) this.load.json(`detail-${src.key}`, src.detailUrl);
    this.load.spritesheet(WINDMILL.key, `${import.meta.env.BASE_URL}${WINDMILL.url}`, {
      frameWidth: WINDMILL.frame, frameHeight: WINDMILL.frame,
    });
    for (const [kind, cfg] of Object.entries(ANIMALS)) {
      this.load.spritesheet(`animal-${kind}`, `${import.meta.env.BASE_URL}game/props/${kind}.png`, {
        frameWidth: cfg.frame, frameHeight: cfg.frame,
      });
    }
    // The sampans drifting between the bridges, painted at 2× (art/boats).
    this.load.image(SAMPAN_KEY, `${import.meta.env.BASE_URL}game/props/sampan.png`);
    this.spec.load(this);
    loadVillagers(this);
    loadKeepers(this);
    loadWardrobe(this);
  }

  create() {
    this.pal = worldPalette();
    this.lastMoved = '';   // a restarted scene reports where it stands
    this.cameras.main.setZoom(this.args.dpr * this.zoom);
    this.cameras.main.setRoundPixels(true);
    // Belt and braces: the pixelArt config flag doesn't reliably reach
    // runtime-loaded sheets, and linear filtering blurs 16px art badly.
    const src = defaultMap();
    for (const key of [`tiles-${src.key}`, `ground-${src.key}`, `over-${src.key}`, `night-${src.key}`, `night-over-${src.key}`, PROPS_KEY, SAMPAN_KEY]) {
      if (this.textures.exists(key)) this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    this.textures.get(VILLAGERS_KEY).setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.textures.get(WINDMILL.key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    for (const [kind, cfg] of Object.entries(ANIMALS)) {
      this.textures.get(`animal-${kind}`).setFilter(Phaser.Textures.FilterMode.NEAREST);
      if (!this.anims.exists(`animal-${kind}-idle`)) {
        this.anims.create({
          key: `animal-${kind}-idle`,
          frames: this.anims.generateFrameNumbers(`animal-${kind}`, { start: 0, end: cfg.frames - 1 }),
          frameRate: cfg.rate,
          repeat: -1,
        });
      }
    }
    if (!this.anims.exists('windmill-spin')) {
      this.anims.create({
        key: 'windmill-spin',
        frames: this.anims.generateFrameNumbers(WINDMILL.key, { start: 0, end: WINDMILL.frames - 1 }),
        frameRate: WINDMILL.rate,
        repeat: -1,
      });
    }
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.wasd = kb.addKeys('W,A,S,D') as WorldScene['wasd'];
    // Stop arrows/space from scrolling the page while the world has the screen.
    kb.addCapture(['UP', 'DOWN', 'LEFT', 'RIGHT', 'SPACE']);
    // Local development: P logs where the buddy and the pointer are, in the
    // map generator's tiles — handy for saying where something's wrong.
    if (import.meta.env.DEV) kb.on('keydown-P', () => console.log('[world] position', this.debugPosition()));
    // …and the scene itself on window, to drive it from the console.
    if (import.meta.env.DEV) (window as unknown as { __world?: WorldScene }).__world = this;

    // Tap the ground → walk there (through a door if it's another area).
    this.input.on(
      'pointerdown',
      (pointer: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
        if (this.tapPeer(pointer)) return;
        if (over.length > 0) return; // a station handled it
        // Two fingers down is a pinch starting, not a tap to walk. Checked on
        // the pointers themselves because pinchStart isn't set until the first
        // move, which is after this second pointerdown fires.
        if (this.input.pointer1.isDown && this.input.pointer2.isDown) return;
        this.routeTo(pointer.worldX, pointer.worldY);
      },
    );

    // Wheel / trackpad scroll zooms. Accumulated so a trackpad's many small
    // deltas still add up to one step rather than flying through the range.
    let wheelAccum = 0;
    this.input.on('wheel', (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      wheelAccum += dy;
      if (Math.abs(wheelAccum) < 40) return;
      this.zoomBy(wheelAccum < 0 ? 1 : -1);
      wheelAccum = 0;
    });

    // Two-finger pinch on touch.
    this.input.addPointer(1);
    this.input.on('pointermove', () => {
      const [a, b] = [this.input.pointer1, this.input.pointer2];
      if (!a.isDown || !b.isDown) { this.pinchStart = 0; return; }
      const dist = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
      if (this.pinchStart === 0) {
        this.pinchStart = dist;
        this.pinchZoom = this.zoom;
        return;
      }
      const target = this.pinchZoom * (dist / this.pinchStart);
      // Snap to the nearest step so the art stays on whole pixels.
      let best = 0;
      for (let i = 1; i < ZOOM_STEPS.length; i++) {
        if (Math.abs(ZOOM_STEPS[i] - target) < Math.abs(ZOOM_STEPS[best] - target)) best = i;
      }
      this.setZoomIndex(best);
    });
    this.input.on('pointerup', () => {
      if (!this.input.pointer1.isDown || !this.input.pointer2.isDown) this.pinchStart = 0;
    });

    this.buildTerrain();
    this.buildStations();
    this.buildProgress();
    this.createBuddy();
    this.setRide(this.args.ride ?? 'walk');
    this.spawnTraffic();
    this.spawnFarmers();
    this.spawnVendors();
    this.spawnAmbient();
    buildExtras({
      scene: this,
      tilePx: this.tilePx,
      scale: SCALE,
      depth: { ground: DEPTH_BUDDY - 1, actors: DEPTH_BUDDY - 1 },
      tinted: this.tinted,
      performer: (x, y, n) => {
        const look = keeperLookFor(n);
        return this.add.sprite(x, y, VILLAGERS_KEY, `${look}-idle-0`).setOrigin(0.5, 1).setScale(SCALE * 0.9)
          .play({ key: villagerAnim(this, look, 'idle'), delay: n * 90 });
      },
      calm: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    });
    this.signs = buildPlaySigns({
      scene: this,
      tilePx: this.tilePx,
      scale: SCALE,
      depth: { ring: DEPTH_STATIONS, sign: DEPTH_BUDDY - 0.5 },
      name: (game) => t(`world.sign.${game}`),
      text: (text) => this.nameText(text, 6, 11, '#f0c050'),
      mark: () => this.questMark(0x7fe0cf).setY(0),
      onTap: (p, game, x, y) => {
        if (this.tapPeer(p)) return;
        const spot = this.nearestPlay(game, x, y);
        if (spot) this.routeTo(spot.x, spot.y);
      },
    });
    this.setPlayed([...this.played]);
    this.targetMark = this.add
      .circle(0, 0, 8)
      .setStrokeStyle(2.5, 0xffd23f)
      .setDepth(DEPTH_MARK)
      .setVisible(false);
    this.tweens.add({
      targets: this.targetMark,
      scale: { from: 0.5, to: 1.6 },
      alpha: { from: 1, to: 0 },
      duration: 800,
      repeat: -1,
    });

    this.cameras.main.startFollow(this.buddy, true, FOLLOW_LERP, FOLLOW_LERP);
    this.ready = true;
    // A restarted scene starts bare: what was up went with the old one.
    this.festive = undefined;
    this.festiveUp = null;
    this.setFestive(this.festiveWanted);

    // Map tags use the HUD's web font, which may still be loading when the
    // scene first draws; redraw every text once it has landed.
    void document.fonts?.load(`700 12px ${FONT}`).then(() => {
      if (!this.sys.isActive()) return;
      const redraw = (objs: Phaser.GameObjects.GameObject[]) => objs.forEach((o) => {
        if (o instanceof Phaser.GameObjects.Text) o.setFontFamily(FONT);
        else if (o instanceof Phaser.GameObjects.Container) redraw(o.list);
      });
      redraw(this.children.list);
    });
  }

  // ── React-facing API ──

  /** The skills with one of today's plan tasks still to do: their keepers
   *  wear a "!", as a quest-giver would, so it's clear who to walk up to. */
  setQuests(skills: string[]) {
    this.quests = new Set(skills);
    for (const n of this.nodes) n.mark.setVisible(this.quests.has(n.feature));
  }
  private quests = new Set<string>();

  /** The play spots opened before: the rest wear a "!". */
  setPlayed(games: string[]) {
    this.played = new Set(games);
    for (const s of this.signs) s.mark.setVisible(!this.played.has(s.game));
  }
  private played = new Set<string>();
  private signs: PlaySign[] = [];

  /** Swap in fresh progress (an answer landed, a day was studied). */
  setProgress(progress: WorldProgress) {
    const prev = this.args.progress;
    this.args.progress = progress;
    if (this.ready && prev.mastered !== progress.mastered) this.buildProgress();
  }

  // ── Zoom ──

  /** The current user zoom factor (1 = the map's natural 2× tile scale). */
  get zoom(): number {
    return ZOOM_STEPS[this.zoomIndex];
  }

  /** Step the zoom in (+1) or out (−1). */
  zoomBy(step: number) {
    this.setZoomIndex(this.zoomIndex + step);
  }

  resetZoom() {
    this.setZoomIndex(DEFAULT_ZOOM_INDEX);
  }

  private setZoomIndex(i: number) {
    const next = Phaser.Math.Clamp(Math.round(i), 0, ZOOM_STEPS.length - 1);
    if (next === this.zoomIndex) return;
    this.zoomIndex = next;
    this.applyZoom();
    this.game.events.emit(WORLD_EVENTS.zoom, this.zoom);
  }

  /** The camera zoom is the device pixel ratio (which keeps the canvas sharp)
   *  multiplied by whatever the player has chosen. */
  private applyZoom() {
    this.cameras.main.setZoom(this.args.dpr * this.zoom);
    // A wider view can now exceed the area bounds — re-clamp so the camera
    // doesn't sit half off the map.
    this.applyCameraBounds();
  }

  /** Re-resolve colors from CSS variables after a theme switch. Terrain stays;
   *  only the night veil, scenery tints and the colored text are refreshed. */
  applyTheme() {
    if (!this.ready) return;
    this.pal = worldPalette();
    this.applyNight();
    for (const l of this.labels) {
      if (l.place !== this.litPlace) l.text.setColor(this.pal.zones[l.theme].labelCss);
    }
    this.cameras.main.setBackgroundColor(this.pal.void);
    this.buildStations();
  }

  /**
   * A season's decorations up, or none. Safe to call before the scene is
   * ready (it's remembered and applied then) and as often as you like.
   */
  setFestive(season: Season | null) {
    this.festiveWanted = season;
    if (!this.ready || season === this.festiveUp) return;
    this.festive?.destroy();
    this.festive = undefined;
    this.festiveUp = season;
    for (const v of this.vendors) {
      v.sprite.setLook(season === 'christmas' ? { ...v.look, hat: 'santa' } : v.look);
    }
    if (!season) return;
    const ctx = (): FestiveContext => ({
      scene: this,
      tilePx: this.tilePx,
      scale: SCALE,
      strolls: this.meta.strolls,
      labels: this.labels,
      keepers: this.meta.slots,
      depth: { ground: DEPTH_BUDDY - 1, over: DEPTH_OVER + 1, glow: DEPTH_OVER },
      tinted: this.tinted,
      night: !this.pal.light,
      calm: !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      // Fired from the citadel wall either side of Kỳ Đài; words written past
      // Ngọ Môn, over the blue of the Thái Dịch lakes, where they read best.
      pads: FIREWORKS_PADS,
      sky: { x: (FIREWORKS_PADS[0].x + FIREWORKS_PADS[1].x) / 2, y: 32 },
      avoid: [STAGE_AREA],
    });
    if (season === 'lunar') { this.festive = buildFestive(ctx()); return; }
    this.loadSnow((snow) => {
      // The switch may have moved while the snow was on its way.
      if (this.festiveUp === 'christmas' && !this.festive) this.festive = buildChristmas(ctx(), snow);
    });
  }

  /** Christmas's snow layers, fetched the first time they're wanted; null if they can't be. */
  private loadSnow(then: (snow: SnowLayers | null) => void) {
    const src = defaultMap(), snow = { ground: `snow-${src.key}`, over: `snow-over-${src.key}` };
    const have = () => this.textures.exists(snow.ground) && this.textures.exists(snow.over);
    if (have() || !src.snowUrl || !src.snowOverUrl) { then(have() ? snow : null); return; }
    if (!this.textures.exists(snow.ground)) this.load.image(snow.ground, src.snowUrl);
    if (!this.textures.exists(snow.over)) this.load.image(snow.over, src.snowOverUrl);
    this.load.once(Phaser.Loader.Events.COMPLETE, () => {
      if (have()) for (const key of Object.values(snow)) this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      then(have() ? snow : null);
    });
    this.load.start();
  }

  /** A right answer at the launch pad: a firework spelling the word. Only while Tết is up. */
  launchFirework(word: string, big: boolean) {
    this.festive?.launch(word, big, { x: this.buddy.x, y: this.buddy.y });
  }

  /** Point the day/night dressing at the current palette. */
  private applyNight() {
    const night = !this.pal.light;
    this.festive?.setNight(night);
    this.nightVeil?.setVisible(night);
    this.nightLights?.setVisible(night);
    this.nightOverLights?.setVisible(night);
    for (const b of this.beams) b.setVisible(night);
    for (const s of this.tinted) {
      if (night) s.setTint(NIGHT_TINT); else s.clearTint();
    }
  }

  /** Fast travel: fade out, drop the buddy in front of a keeper, fade in. */
  travelTo(nodeId: string) {
    if (!this.ready) return;
    const node = this.nodes.find((n) => n.id === nodeId);
    if (node) this.jumpTo(node.x, node.y + 50);
  }

  /** Fast travel to a named place (its label on the map) — the welcome's
   *  history stop. Just below the name, so its story card comes up. */
  travelToPlace(placeId: string) {
    if (!this.ready) return;
    const l = this.meta.labels.find((m) => m.place === placeId);
    if (l) this.jumpTo(l.x, l.y + this.tilePx);
  }

  /** Fast travel to one of the playground's games. */
  travelToPlay(game: string) {
    if (!this.ready) return;
    const p = this.meta.plays.find((m) => m.game === game);
    if (p) this.jumpTo(p.x, p.y);
  }

  /** Fast travel to another player: beside them, where they're headed. */
  travelToPeer(id: string) {
    if (!this.ready) return;
    const o = this.others.get(id);
    if (o) this.jumpTo(o.tx + this.tilePx, o.ty);
  }

  private jumpTo(x: number, y: number) {
    const spot = this.clampToWalkable(x, y) ?? { x, y };
    this.route = [];
    const cam = this.cameras.main;
    const [r, g, b] = this.pal.light ? [255, 255, 255] : [0, 0, 0];
    // A travel may interrupt a travel: clear the old fade and its handler.
    cam.off(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE);
    cam.resetFX();
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.buddy.setPosition(spot.x, spot.y);
      // Fast travel can land in another area — move the camera's room with it.
      this.enterArea(this.areaIndexFor(spot.y));
      // Re-follow to snap the camera instead of lerping across the map.
      cam.startFollow(this.buddy, true, FOLLOW_LERP, FOLLOW_LERP);
      cam.fadeIn(200, r, g, b);
    });
    cam.fadeOut(150, r, g, b);
  }

  // ── Areas & gates ──

  /** Split the map into the strips between doors, named by the label inside. */
  private computeAreas(): WorldArea[] {
    const cuts = this.meta.doors.map((d) => d.y).sort((a, b) => a - b);
    const edges = [0, ...cuts, this.worldH];
    const areas: WorldArea[] = [];
    for (let i = 0; i < edges.length - 1; i++) {
      const top = edges[i];
      const bottom = edges[i + 1];
      const label = this.meta.labels.find((l) => l.y >= top && l.y < bottom);
      areas.push({ name: label ? (label.place ? t(`places.${label.place}`) : label.text) : t('world.areaFallback', { n: i + 1 }), theme: label?.theme ?? 'forest', top, bottom });
    }
    return areas;
  }

  private areaIndexFor(y: number): number {
    const i = this.areas.findIndex((a) => y >= a.top && y < a.bottom);
    if (i !== -1) return i;
    return y < 0 ? 0 : Math.max(0, this.areas.length - 1);
  }

  private applyCameraBounds() {
    const a = this.areas[this.areaIndex];
    if (a) this.cameras.main.setBounds(0, a.top, this.worldW, a.bottom - a.top);
    else this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);
  }

  private enterArea(index: number) {
    const changed = index !== this.areaIndex;
    this.areaIndex = index;
    this.applyCameraBounds();
    const area = this.areas[index];
    // Only announce a genuinely new area — fast travel inside one shouldn't.
    if (area && changed) this.game.events.emit(WORLD_EVENTS.area, { index, area });
  }

  /** Step through the gate between two areas: fade, place the buddy just inside
   *  the new one, fade back in. */
  private crossGate(next: number) {
    const south = next > this.areaIndex;
    const boundary = south ? this.areas[this.areaIndex].bottom : this.areas[this.areaIndex].top;
    const door = this.meta.doors.reduce<{ x: number; y: number } | null>(
      (best, d) => (!best || Math.abs(d.y - boundary) < Math.abs(best.y - boundary) ? d : best),
      null,
    );
    if (!door) { this.enterArea(next); return; }

    this.crossing = true;
    this.route = [];
    const cam = this.cameras.main;
    const [r, g, b] = this.pal.light ? [255, 255, 255] : [0, 0, 0];
    cam.off(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE);
    cam.resetFX();
    cam.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const lead = this.tilePx * 3; // land clear of the crossing, not on it
      const spot = this.clampToWalkable(door.x, south ? door.y + lead : door.y - lead)
        ?? { x: door.x, y: south ? door.y + lead : door.y - lead };
      this.buddy.setPosition(spot.x, spot.y);
      this.enterArea(next);
      cam.startFollow(this.buddy, true, FOLLOW_LERP, FOLLOW_LERP);
      cam.fadeIn(220, r, g, b);
      this.crossing = false;
    });
    cam.fadeOut(180, r, g, b);
  }

  /** Everything the React minimap needs. Positions are world pixels. */
  snapshot(): WorldSnapshot {
    return {
      worldW: this.worldW,
      worldH: this.worldH,
      areas: this.areas,
      nodes: this.nodes.map((n) => ({
        id: n.id,
        x: n.x,
        y: n.y,
        kind: 'feature',
      })),
    };
  }

  // ── World construction ──

  /**
   * The parts of the world that never change: the tilemap itself, the collision
   * grid, the object-layer metadata and the animated scenery. Parsing the
   * template allocates a Tile object per cell per layer (~67k for the village),
   * so this runs exactly once per scene — station data changes go through
   * {@link buildStations} instead.
   */
  private buildTerrain() {
    const src = defaultMap();

    const map = this.make.tilemap({ key: `map-${src.key}` });
    const tiles = map.addTilesetImage(src.tilesetName, `tiles-${src.key}`)!;
    // Painted layers, sea → land → props (the `walls` layer is collision-only,
    // hidden in the template, and read below without being drawn).
    //
    // These go on the GPU path: one quad and one draw call per layer, with the
    // tile grid uploaded as a data texture, instead of the CPU walking visible
    // tiles every frame. The template fits its restrictions — a single
    // orthographic tileset, well under 4096² tiles — and it still animates the
    // sea. The one thing it gives up is tinting, so night falls via `nightVeil`.
    const gpu = this.game.renderer.type === Phaser.WEBGL;
    const props = this.readProps(map);
    WORLD_LAYERS.forEach((name, i) => {
      const depth = i * DEPTH_STEP;
      if (PROP_LAYERS.has(name)) {
        this.addProps(props.filter((p) => p.layer === name), depth);
        return;
      }
      if (!map.getLayer(name)) return;   // template doesn't paint this one
      map.createLayer(name, tiles, undefined, undefined, gpu)?.setScale(SCALE).setDepth(depth);
    });
    // A painted map: the ground goes under everything, the over layer above
    // the buddy. It takes the night tint itself, since it sits over the veil.
    // Drawn in high detail (scripts/hue/hd), the map also comes as patches
    // covering all of it — twice the pixels, so half the scale. The 1× images
    // are cut along the same lines, so a patch streamed in near the camera
    // can hide just its own part of them.
    const patches = (this.cache.json.get(`detail-${src.key}`) ?? []) as DetailPatch[];
    const ground = `ground-${src.key}`;
    const over = `over-${src.key}`;
    const baseOver: Phaser.GameObjects.Image[] = [];
    const rects = patches.length
      ? patchRects(patches, map.widthInPixels, map.heightInPixels)
      : [{ x: 0, y: 0, w: map.widthInPixels, h: map.heightInPixels }];
    this.patchSlots = rects.map((r, i) => {
      const base: Phaser.GameObjects.Image[] = [];
      if (this.textures.exists(ground)) {
        base.push(this.add.image(0, 0, ground).setOrigin(0, 0).setScale(SCALE).setCrop(r.x, r.y, r.w, r.h).setDepth(-1));
      }
      if (this.textures.exists(over)) {
        const o = this.add.image(0, 0, over).setOrigin(0, 0).setScale(SCALE).setCrop(r.x, r.y, r.w, r.h).setDepth(DEPTH_OVER);
        base.push(o);
        baseOver.push(o);
      }
      return { patch: patches[i], ...r, base, detail: null, loading: false };
    });
    this.patchDir = src.detailUrl ? src.detailUrl.slice(0, src.detailUrl.lastIndexOf('/') + 1) : '';
    // A restarted scene starts with none streamed in; free what the last one held.
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const s of this.patchSlots) this.dropPatch(s);
      this.patchSlots = [];
    });
    this.worldW = map.widthInPixels * SCALE;
    this.worldH = map.heightInPixels * SCALE;
    this.tilePx = map.tileWidth * SCALE;

    // Collision straight from the walls layer.
    const walls = map.getLayer('walls')!;
    this.blocked = walls.data.map((row) => row.map((t) => t.index > 0));
    // Where the buses drive.
    const roads = map.getLayer('roads');
    this.roadTiles = roads ? roads.data.map((row) => row.map((t) => t.index > 0)) : [];

    this.meta = this.readMeta(map);

    // Night falls on the same (day-lit) art: a multiply veil across the map,
    // under everything the scene draws on top of the tiles.
    this.nightVeil = this.add
      .rectangle(0, 0, this.worldW, this.worldH, NIGHT_TINT)
      .setOrigin(0, 0)
      .setDepth(DEPTH_NIGHT)
      .setBlendMode(Phaser.BlendModes.MULTIPLY)
      .setVisible(false);
    // Bridge lights glow through it, breathing slowly rather than blinking.
    const lights = `night-${src.key}`;
    this.nightLights = undefined;
    if (this.textures.exists(lights)) {
      this.nightLights = this.add.image(0, 0, lights)
        .setOrigin(0, 0).setScale(SCALE).setDepth(DEPTH_LIGHTS)
        .setVisible(false);
      // Roofs and eaves, lit over the layer that would hide them.
      const overLights = `night-over-${src.key}`;
      this.nightOverLights = this.textures.exists(overLights)
        ? this.add.image(0, 0, overLights).setOrigin(0, 0).setScale(SCALE).setDepth(DEPTH_OVER + 0.02).setVisible(false)
        : undefined;
      this.tweens.add({
        targets: [this.nightLights, ...(this.nightOverLights ? [this.nightOverLights] : [])], alpha: { from: 1, to: 0.6 },
        duration: 2400, yoyo: true, repeat: -1, ease: 'sine.inOut',
      });
    }
    // Ngọ Môn's searchlights on a festival night: pale blue beams fanning up
    // from behind the gate, each fading as it climbs and sweeping slowly at
    // its own pace. Added light, over the roofs.
    this.beams = this.meta.searchlights.map((s, i) => {
      const len = this.tilePx * 18, far = this.tilePx * 1.4;
      const g = this.add.graphics({ x: s.x, y: s.y }).setDepth(DEPTH_OVER + 0.03).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
      // A wide faint halo, then the beam's core; the lamps themselves stand
      // hidden behind the pavilion.
      g.fillGradientStyle(0x6f9cff, 0x6f9cff, 0x6f9cff, 0x6f9cff, 0.22, 0, 0, 0);
      g.fillTriangle(0, 0, -far * 1.6, -len, far * 1.6, -len);
      g.fillGradientStyle(0xb8d0ff, 0xb8d0ff, 0xb8d0ff, 0xb8d0ff, 0.45, 0, 0, 0);
      g.fillTriangle(0, 0, -far / 2, -len, far / 2, -len);
      g.setAngle(s.angle);
      this.tweens.add({
        targets: g, angle: { from: s.angle - 10, to: s.angle + 10 },
        duration: 4200 + i * 650, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * 300,
      });
      return g;
    });

    const layer = this.add.container(0, 0).setDepth(DEPTH_SCENERY);
    this.tinted = [...baseOver];

    // Animated scenery: windmills turn where the map placed them (feet at the
    // point, drawn 2× to match the tiles' on-screen size, tinted at night).
    for (const w of this.meta.windmills) {
      const mill = this.add
        .sprite(w.x, w.y, WINDMILL.key, 0)
        .setOrigin(0.5, 1)
        .setScale(SCALE);
      mill.play('windmill-spin');
      layer.add(mill);
      this.tinted.push(mill);
    }

    // Grazing animals wandering their patch of grass.
    this.animals = [];
    for (const a of this.meta.animals) {
      const cfg = ANIMALS[a.kind] ?? ANIMALS.chicken;
      const sprite = this.add
        .sprite(a.x, a.y, `animal-${a.kind}`, 0)
        .setOrigin(0.5, 1)
        .setScale(cfg.scale)
        .setDepth(DEPTH_SCENERY);
      sprite.play(`animal-${a.kind}-idle`, true);
      layer.add(sprite);
      this.tinted.push(sprite);
      this.animals.push({ sprite, cfg, hx: a.x, hy: a.y, tx: a.x, ty: a.y, pause: Math.random() * 2000 });
    }

    this.labels = [];
    // Over the roofs, so a lit name is never under the building it names.
    const names = this.add.container(0, 0).setDepth(DEPTH_OVER + 0.05);
    for (const l of this.meta.labels) {
      if (l.hidden) continue;   // names the area without a sign on the map
      // Place names as a game's map writes them: outlined, no box, and only
      // there once you're near.
      const text = this.add
        .text(l.x, l.y, l.place ? t(`places.${l.place}`) : l.text, {
          fontFamily: FONT,
          fontSize: '12px',
          fontStyle: 'bold',
          color: this.pal.zones[l.theme].labelCss,
          stroke: '#1c120c',
          strokeThickness: 3,
          resolution: this.args.dpr,
        })
        .setOrigin(0, 0.5)
        .setAlpha(l.place ? LABEL_REST : SIGN_REST);
      names.add(text);
      this.labels.push({ text, theme: l.theme, place: l.place });
    }

    // Each area is its own "room": the camera is locked to the strip the buddy
    // is standing in, so crossing a gate reads as arriving somewhere new.
    this.areas = this.computeAreas();
    this.areaIndex = this.areaIndexFor(this.meta.spawn.y);
    this.applyCameraBounds();
    this.cameras.main.setBackgroundColor(this.pal.void);
    this.applyNight();
  }

  /** The data-driven markers: collections, feature buildings and the build
   *  plot. Cheap enough to throw away and redo whenever collections change. */
  private buildStations() {
    this.stationLayer?.destroy();
    this.nodes = [];
    const layer = this.add.container(0, 0).setDepth(DEPTH_STATIONS);
    this.stationLayer = layer;

    // Keepers stand at the map's feature slots — by id where the map names
    // one, else in list order. Collections have one keeper too, whose menu
    // lists them all, rather than a villager per collection crowding the map.
    const slots = this.meta.slots;
    const loose = slots.filter((s) => !s.feature);
    this.args.features.forEach((f, i) => {
      const slot = slots.find((s) => s.feature === f.id) ?? loose.shift();
      if (slot) this.addFeature(layer, f, slot, keeperLookFor(i));
    });

    // Carry the open card across the rebuild: re-light the keeper the buddy
    // is standing at.
    const still = this.nodes.find((n) => n.id === this.nearestId);
    if (still) {
      still.ring.setVisible(true);
      still.root.setScale(1.12);
    } else if (this.nearestId !== null) {
      this.nearestId = null;
      this.game.events.emit(WORLD_EVENTS.near, null);
    }
  }

  /**
   * The flag on Kỳ Đài, flying at the top of its pole as the real one does,
   * waving. (The river once carried a paper lantern for each mastered word;
   * they were taken off it — the count is on the status bar — and the map's
   * lantern spots now only place the water's glints.)
   */
  private buildProgress() {
    for (const item of this.progressItems) item.destroy();
    this.progressItems = [];
    const flag = this.meta.flag;
    if (flag) {
      const g = this.add.graphics();
      // Drawn at source pixels × SCALE, from the pole outwards (origin left).
      g.fillStyle(0xcc2a26, 1).fillRect(0, 0, 22 * SCALE, 14 * SCALE);
      g.fillStyle(0x9e1f1c, 1).fillRect(0, 12 * SCALE, 22 * SCALE, 2 * SCALE);
      g.fillStyle(0xfad646, 1);
      const star = [[11, 3], [10, 4], [11, 4], [12, 4], [8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 5], [14, 5],
        [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [10, 7], [11, 7], [12, 7], [9, 8], [10, 8], [12, 8], [13, 8]];
      for (const [sx, sy] of star) g.fillRect(sx * SCALE, sy * SCALE, SCALE, SCALE);
      const banner = this.add.container(flag.x, flag.y, [g]).setDepth(DEPTH_OVER + 1);
      this.tweens.add({ targets: banner, scaleX: { from: 1, to: 0.9 }, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      this.progressItems.push(banner);
    }
  }

  /** Pull the loose scenery sprites out of the map's `props` object layer. */
  private readProps(map: Phaser.Tilemaps.Tilemap): PropDef[] {
    type TiledProp = { name: string; value: unknown };
    const out: PropDef[] = [];
    for (const obj of map.getObjectLayer('props')?.objects ?? []) {
      const props = (obj.properties ?? []) as TiledProp[];
      const num = (name: string, fallback: number) => {
        const v = props.find((p) => p.name === name)?.value;
        return typeof v === 'number' ? v : fallback;
      };
      out.push({
        name: obj.name,
        x: (obj.x ?? 0) * SCALE,
        y: (obj.y ?? 0) * SCALE,
        frames: num('frames', 1),
        fps: num('fps', 0),
        originX: num('originX', 0),
        originY: num('originY', 0),
        scaleX: num('scaleX', 1),
        scaleY: num('scaleY', 1),
        layer: String(props.find((p) => p.name === 'layer')?.value ?? ''),
      });
    }
    return out;
  }

  /**
   * Place one prop layer. Sprites share a single atlas texture, and each
   * distinct animated sprite gets one looping clip that every instance of it
   * plays — staggered, so a row of identical trees doesn't sway in lockstep.
   */
  private addProps(defs: PropDef[], depth: number) {
    for (const p of defs) {
      const frame = `${p.name}_0`;
      if (!this.textures.getFrame(PROPS_KEY, frame)) continue;   // atlas is stale
      const sprite = this.add
        .sprite(p.x, p.y, PROPS_KEY, frame)
        .setOrigin(p.originX, p.originY)
        .setScale(SCALE * p.scaleX, SCALE * p.scaleY)
        .setDepth(depth);

      if (p.frames > 1 && p.fps > 0) {
        const key = `prop-${p.name}`;
        if (!this.anims.exists(key)) {
          this.anims.create({
            key,
            frames: Array.from({ length: p.frames }, (_, i) => ({ key: PROPS_KEY, frame: `${p.name}_${i}` })),
            frameRate: p.fps,
            repeat: -1,
          });
        }
        sprite.play({ key, delay: (p.x * 13 + p.y * 7) % 900 });
      }
    }
  }

  /** Pull spawn/doors/labels/station slots out of the map's object layer. */
  private readMeta(map: Phaser.Tilemaps.Tilemap): MapMeta {
    const meta: MapMeta = {
      spawn: { x: this.worldW / 2, y: this.worldH / 2 },
      doors: [],
      labels: [],
      windmills: [],
      animals: [],
      slots: [],
      flag: null,
      searchlights: [],
      lanterns: [],
      strolls: [],
      smokes: [],
      sprays: [],
      farmers: [],
      focus: [],
      plays: [],
      busStops: [],
      stalls: [],
    };
    const lanterns: { x: number; y: number; order: number }[] = [];
    type TiledProp = { name: string; value: unknown };
    const objects = map.getObjectLayer('meta')?.objects ?? [];
    for (const obj of objects) {
      const props = (obj.properties ?? []) as TiledProp[];
      const get = (name: string) => props.find((p) => p.name === name)?.value;
      const x = (obj.x ?? 0) * SCALE;
      const y = (obj.y ?? 0) * SCALE;
      switch (obj.type) {
        case 'spawn':
          meta.spawn = { x, y };
          break;
        case 'door':
          meta.doors.push({ x, y });
          break;
        case 'windmill':
          meta.windmills.push({ x, y });
          break;
        case 'flag':
          meta.flag = { x, y };
          break;
        case 'searchlight':
          meta.searchlights.push({ x, y, angle: Number(get('angle') ?? 0) });
          break;
        case 'lantern':
          lanterns.push({ x, y, order: Number(get('order') ?? lanterns.length) });
          break;
        case 'stroll':
          meta.strolls.push({ x, y, to: Number(get('to') ?? 0) * SCALE });
          break;
        case 'smoke':
          meta.smokes.push({ x, y });
          break;
        case 'spray':
          meta.sprays.push({ x, y });
          break;
        case 'farmer':
          meta.farmers.push({ x, y });
          break;
        case 'focus':
          meta.focus.push({ x, y });
          break;
        case 'play':
          meta.plays.push({ game: String(get('game') ?? ''), x, y });
          break;
        case 'stall':
          meta.stalls.push({ place: String(get('place') ?? ''), dishes: String(get('dishes') ?? get('place') ?? ''), x, y });
          break;
        case 'busStop':
          meta.busStops[Number(get('order') ?? meta.busStops.length)] = {
            place: String(get('place') ?? ''), x, y,
            sx: Number(get('sx') ?? x / SCALE) * SCALE, sy: Number(get('sy') ?? y / SCALE) * SCALE,
          };
          break;
        case 'animal':
          meta.animals.push({ x, y, kind: String(get('kind') ?? 'chicken') });
          break;
        case 'label': {
          const t = get('theme');
          meta.labels.push({
            x, y,
            text: String(get('text') ?? ''),
            theme: t === 'desert' ? 'desert' : t === 'snow' ? 'snow' : 'forest',
            hidden: get('hidden') === true || get('hidden') === 'true',
            place: get('place') ? String(get('place')) : undefined,
          });
          break;
        }
        case 'station': {
          // Older templates also carry per-collection slots (public, system);
          // only the keepers' are used now.
          if (get('region') !== 'feature') break;
          const feature = get('feature');
          const place = get('place');
          meta.slots.push({
            x, y, slot: Number(get('slot') ?? 0),
            feature: typeof feature === 'string' ? feature : undefined,
            place: typeof place === 'string' ? place : undefined,
          });
          break;
        }
      }
    }
    meta.slots.sort((a, b) => a.slot - b.slot);
    // The places added at runtime (worldExtras.ts) are play spots like the map's own.
    for (const p of EXTRA_PLAYS) meta.plays.push({ game: p.game, x: p.x * map.tileWidth * SCALE, y: p.y * map.tileWidth * SCALE });
    meta.lanterns = lanterns.sort((a, b) => a.order - b.order).map(({ x, y }) => ({ x, y }));
    return meta;
  }

  /** An app page as a little building: walk up and React opens its card, whose
   *  "Enter" navigates to the page's route. Behaves like a station for
   *  proximity, but carries no words/progress. */
  private addFeature(layer: Phaser.GameObjects.Container, f: WorldFeature, slot: MapSlot, look: VillagerLook) {
    const { x, y, place } = slot;
    const poi = this.pal.poi;
    const root = this.add.container(x, y);

    // In reach: no frame around them, just a soft warm glow on the ground at
    // their feet, breathing.
    const ring = this.add.ellipse(0, 2, 56, 18, poi.color, 0.32).setVisible(false);
    this.tweens.add({ targets: ring, scaleX: 1.15, scaleY: 1.15, alpha: 0.18, duration: 900, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    root.add(ring);

    // The map paints the building itself — this is its keeper at the door,
    // dressed for their trade and carrying its tool (game/keeperLooks.ts), so
    // you can tell who's who by looking; a keeper with no dress is a villager.
    // Speaking's keeper is the pair already performing on the cải lương
    // stage behind this spot (worldExtras.ts), so nobody is drawn here.
    const staged = f.id === 'speaking';
    if (!staged) root.add(this.add.ellipse(0, 2, 26, 7, 0x000000, 0.25));
    const dress = KEEPER_DRESS[f.id];
    const row = keeperSpriteRow(f.id);
    if (staged) {
      // nobody: see above
    } else if (row >= 0) {
      const sprite = this.add.sprite(0, 2, KEEPERS_KEY, row * 2).setOrigin(0.5, 1).setScale(SCALE);
      sprite.play({ key: keeperAnim(this, row), delay: (x * 7 + y) % 700 });
      root.add(sprite);
    } else if (dress) {
      root.add(new Dressed(this, 0, 2, dress.look, propLayers(dress)).setScale(SCALE));
    } else {
      const sprite = this.add
        .sprite(0, 2, VILLAGERS_KEY, `${look}-idle-0`)
        .setOrigin(0.5, 1)
        .setScale(SCALE);
      sprite.play({ key: villagerAnim(this, look, 'idle'), delay: (x * 7 + y) % 700 });
      root.add(sprite);
    }

    // Their name as a game would write it: outlined pixel text, no box — the
    // skill in gold, the place under it.
    root.add(this.nameText(t(f.nameId), 6, 11, '#f0c050'));
    if (place) root.add(this.nameText(place, 20, 9, this.pal.textCss));

    root.setSize(84, 84);
    root.setInteractive({ useHandCursor: true });
    root.on(
      'pointerdown',
      (p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation();
        if (!this.tapPeer(p)) this.routeTo(x, y + 50);
      },
    );

    // The stage's keeper is two people, so each wears the mark — placed from
    // where they stand on the stage, not from this spot before it.
    const mark = staged
      ? this.add.container(STAGE_CAST.x * this.tilePx - x, STAGE_CAST.y * this.tilePx - y - STAGE_CAST.floor * SCALE - 2, STAGE_CAST.dx.map((dx) => this.add.container(dx * SCALE, 0, [this.questMark()])))
      : this.questMark();
    mark.setVisible(this.quests.has(f.id));
    root.add(mark);

    layer.add(root);
    this.nodes.push({ id: featureNodeId(f), x, y, root, ring, feature: f.id, mark });
  }

  /** A "!" in a little bubble, bobbing over a keeper's head (gold: a task
   *  from today's plan) or a play spot not tried yet (jade). */
  private questMark(color = 0xf4cf7a) {
    const w = 18, h = 24;
    const g = this.add.graphics();
    g.fillStyle(color, 1).fillRoundedRect(-w / 2, -h, w, h, 5).lineStyle(2, 0x1c120c, 1).strokeRoundedRect(-w / 2, -h, w, h, 5);
    g.fillStyle(color, 1).fillTriangle(-4, -1, 4, -1, 0, 5);
    g.fillStyle(0x1c120c, 1).fillRect(-2, -h + 5, 4, 9).fillRect(-2, -h + 16, 4, 4);
    const mark = this.add.container(0, -50, [g]);
    if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.tweens.add({ targets: g, y: -6, duration: 520, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    return mark;
  }

  /** Outlined text for names on the map — readable on any ground, no box. */
  private nameText(text: string, y: number, size: number, color: string) {
    return this.add
      .text(0, y, text, {
        fontFamily: FONT,
        fontSize: `${size}px`,
        fontStyle: 'bold',
        color,
        stroke: '#1c120c',
        strokeThickness: 3,
        resolution: this.args.dpr,
      })
      .setOrigin(0.5, 0);
  }

  // ── The buddy ──

  private createBuddy() {
    const { spawn } = this.meta;

    // Container origin = the buddy's feet.
    this.buddy = this.add.container(spawn.x, spawn.y).setDepth(DEPTH_BUDDY);
    this.buddy.add(this.add.ellipse(0, 2, 23, 6, 0x000000, 0.28));
    // Which one is you, among other players the same size: a soft white ring
    // at your feet, breathing slowly.
    const ring = this.add.ellipse(0, 2, 34, 12, 0xffffff, 0.16).setStrokeStyle(2.5, 0xffffff, 1);
    this.buddy.add(ring);
    this.tweens.add({ targets: ring, scale: { from: 0.9, to: 1.2 }, alpha: { from: 1, to: 0.45 }, duration: 1100, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    // Pixel-art layers, scaled up — the size every player is drawn at.
    this.sprite = new Dressed(this, 0, 2, this.args.dress).setScale(this.spec.baseScale * PLAYER_SCALE);
    this.buddy.add(this.sprite);
    this.buddy.add(this.nameText(this.args.buddyName, 6, 10, this.pal.textCss));
  }

  /**
   * Walk clip while moving, idle when standing, facing the way the buddy
   * last went: in profile for left and right (the side view, mirrored for
   * left), towards the camera going down, away from it going up.
   */
  private applyAnim(moving: boolean) {
    const walking = this.ride === 'walk';
    const way: RideView = this.facing === 'down' ? 'front' : this.facing === 'up' ? 'back' : 'side';
    if (way === 'side') this.sideLeft = this.facing === 'left';
    // Riding, the buddy sits still (idle) and the wheels do the moving — seen
    // the way the ride is, which for one drawn only side-on (RIDE_VIEWS) is in
    // profile whichever way it goes.
    const ride = walking ? null : (this.ride as Exclude<Ride, 'walk'>);
    const view = ride && !RIDE_VIEWS[ride].includes(way) ? 'side' : way;
    this.sprite.playClip(moving && walking ? 'walk' : 'idle', true, view);
    const left = this.sideLeft && view === 'side';
    this.sprite.setFlipX(left);
    if (ride && this.rideImage) {
      // Vehicles are drawn facing right; mirror the whole rig to face left.
      const seat = SEAT[ride], k = SCALE * RIDE_SCALE[ride];
      this.rideView = view;
      this.dressRide();
      this.rideImage.setFlipX(left);
      this.rideFront?.setFlipX(left);
      if (view === 'side') this.sprite.setPosition((left ? -seat.x : seat.x) * k, 4 + seat.y * k);
      else this.sprite.setPosition(SEAT_FACING.x * k, 4 + SEAT_FACING.y * k);
      if (this.driver && seat.driver) {
        this.driver.setX((left ? -seat.driver.x : seat.driver.x) * k).setFlipX(left);
        this.driver.play(villagerAnim(this, 'shorthair', moving ? 'walk' : 'idle'), true);
      }
    }
  }

  /** The ride's pictures for the way it's seen and the turn of its wheels:
   *  the vehicle under the rider, and what's drawn over them (a xích lô's
   *  carriage side; head-on, a bicycle's wheel and handlebar). */
  private dressRide() {
    if (!this.rideImage || this.ride === 'walk') return;
    const ride = this.ride, view = this.rideView, frame = this.wheelFrame;
    this.rideImage.setTexture(this.rideTexture(ride, frame, view));
    const key = `ride-${ride}-over-${view}-${frame}`;
    if (!this.textures.exists(key)) {
      const over = drawRideFront(ride, view, frame);
      if (over) this.textures.addCanvas(key, over)?.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    if (!this.textures.exists(key)) { this.rideFront?.setVisible(false); return; }
    if (!this.rideFront) {
      this.rideFront = this.add.image(0, 4, key).setOrigin(0.5, 1).setScale(SCALE * RIDE_SCALE[ride]);
      // Over the rider, under their name.
      this.buddy.addAt(this.rideFront, this.buddy.getIndex(this.sprite) + 1);
    }
    this.rideFront.setTexture(key).setVisible(true);
  }

  /** Where the buddy stands and the pointer points, in the map generator's
   *  tiles (scripts/hue: x across, y down), to one decimal. */
  private debugPosition() {
    const tile = (v: number) => Math.round((v / this.tilePx) * 10) / 10;
    const p = this.input.activePointer;
    return {
      buddy: [tile(this.buddy.x), tile(this.buddy.y)] as [number, number],
      cursor: p.active ? [tile(p.worldX), tile(p.worldY)] as [number, number] : null,
    };
  }

  /** Walk, or ride a bicycle or a xích lô: the buddy gets on (or off) where
   *  they stand, and goes as fast as the ride does. */
  setRide(ride: Ride) {
    this.ride = ride;
    this.args.ride = ride;
    if (!this.buddy) return;
    this.rideImage?.destroy();
    this.rideFront?.destroy();
    this.driver?.destroy();
    this.rideImage = undefined;
    this.rideFront = undefined;
    this.driver = undefined;
    const scale = this.spec.baseScale * PLAYER_SCALE;
    if (ride === 'walk') {
      this.sprite.setPosition(0, 2);
      return;
    }
    // The vehicle under the buddy, wheels on the ground at the buddy's feet.
    const k = SCALE * RIDE_SCALE[ride];
    this.rideImage = this.add.image(0, 4, this.rideTexture(ride, 0)).setOrigin(0.5, 1).setScale(k);
    this.buddy.addAt(this.rideImage, 1);
    const seat = SEAT[ride];
    this.sprite.setPosition(seat.x * k, 4 + seat.y * k);
    if (seat.driver) {
      // A villager pedals behind — the xích lô's driver.
      this.driver = this.add.sprite(seat.driver.x * k, 4 + seat.driver.y * k, VILLAGERS_KEY, 'shorthair-walk-0')
        .setOrigin(0.5, 1).setScale(scale * 0.9);
      this.buddy.addAt(this.driver, 2);   // over the frame, in the saddle
    }
    this.applyAnim(false);
  }

  // ── The bus ──

  /** Where a bus may drive (the map's `roads` layer), by tile. */
  private roadTiles: boolean[][] = [];
  /** The bus on its way: the path (world px) and how far along it is. */
  private bus?: {
    sprite: Phaser.GameObjects.Image; path: { x: number; y: number }[]; i: number; dest: number;
    /** A sightseeing tour: the stops still to come (dest is the first), and
     *  how many in all; `waitUntil` while it stands at a stop. */
    tour?: { next: number[]; of: number; waitUntil: number };
  };

  // ── Other players ──

  /** Everyone else in the world: their buddy, dressed, named, walking to
   *  where they last said they were. */
  private others = new Map<string, {
    rig: Phaser.GameObjects.Container; sprite: Dressed; label: Phaser.GameObjects.Text;
    tx: number; ty: number; facing: string; moving: boolean; bubble?: Phaser.GameObjects.Container;
    /** The look they're dressed in, to re-dress only when it changes —
     *  re-dressing rebuilds the sprite, which blinks. */
    lookKey: string;
  }>();

  /** Someone arrived, moved or changed (`peer`), or left (null). */
  setPeer(id: string, peer: { name: string; look: Look; x: number; y: number; facing: string; moving: boolean } | null) {
    let o = this.others.get(id);
    if (!peer) { o?.rig.destroy(); this.others.delete(id); return; }
    if (!this.ready) return;
    if (!o) {
      const rig = this.add.container(peer.x, peer.y).setDepth(DEPTH_BUDDY - 0.5);
      rig.add(this.add.ellipse(0, 2, 23, 6, 0x000000, 0.22));
      const sprite = new Dressed(this, 0, 2, peer.look).setScale(this.spec.baseScale * PLAYER_SCALE);
      const label = this.nameText(peer.name, 6, 10, '#cfe8ff');
      rig.add([sprite, label]);
      o = { rig, sprite, label, tx: peer.x, ty: peer.y, facing: peer.facing, moving: peer.moving, lookKey: JSON.stringify(peer.look) };
      this.others.set(id, o);
    }
    if (o.label.text !== peer.name) o.label.setText(peer.name);
    const lookKey = JSON.stringify(peer.look);
    if (lookKey !== o.lookKey) { o.lookKey = lookKey; o.sprite.setLook(peer.look); }
    // Far off (a teleport, a bus ride): jump there; near: walk.
    if (Math.hypot(peer.x - o.rig.x, peer.y - o.rig.y) > this.tilePx * 12) o.rig.setPosition(peer.x, peer.y);
    Object.assign(o, { tx: peer.x, ty: peer.y, facing: peer.facing, moving: peer.moving });
  }

  /** A tap on someone opens their card rather than walking there. Checked by
   *  hand in the ground's and the stations' tap handlers, since players
   *  often stand on a station's square and that would take the tap. */
  private tapPeer(p: Phaser.Input.Pointer) {
    for (const [id, o] of this.others) {
      const dx = p.worldX - o.rig.x, dy = p.worldY - o.rig.y;
      if (Math.abs(dx) < 18 && dy > -54 && dy < 8) { this.game.events.emit(WORLD_EVENTS.peer, id); return true; }
    }
    return false;
  }

  /** Walk the others towards where they are. */
  private moveOthers(dt: number) {
    for (const o of this.others.values()) {
      const dx = o.tx - o.rig.x, dy = o.ty - o.rig.y, d = Math.hypot(dx, dy);
      // At least walking pace, and quicker the further behind — someone on a
      // bike outruns a walk, and would fall behind and then jump.
      const step = Math.min(d, Math.max(SPEED * 1.2, d * 8) * dt);
      if (d > 0.5) o.rig.setPosition(o.rig.x + (dx / d) * step, o.rig.y + (dy / d) * step);
      const walking = d > 2 || o.moving;
      const view = o.facing === 'down' ? 'front' : o.facing === 'up' ? 'back' : 'side';
      o.sprite.playClip(walking ? 'walk' : 'idle', true, view).setFlipX(view === 'side' && o.facing === 'left');
      o.rig.setDepth(DEPTH_BUDDY - 0.5 + o.rig.y / 100000);
    }
  }

  /** A speech bubble over a buddy — another player's (`id`) or yours (null):
   *  a wave, or chat. It fades after a while. Drawn like the landing page's
   *  (public/home, .say-b): a white pill with a soft drop shadow, bold ink
   *  text and a small tail, popping in rather than appearing — yours tinted
   *  sky (.tk-say.mine) so you can tell your lines from theirs at a glance. */
  bubble(id: string | null, text: string) {
    const target = id ? this.others.get(id)?.rig : this.buddy;
    if (!target) return;
    const prev = id ? this.others.get(id)?.bubble : this.myBubble;
    prev?.destroy();
    const t = this.add.text(0, 0, text, {
      fontFamily: FONT, fontSize: '12px', fontStyle: '700', color: '#1d1d2f', wordWrap: { width: 160 }, align: 'center', resolution: this.args.dpr,
    }).setOrigin(0.5, 1);
    const padX = 9, padY = 5, w = t.width + padX * 2, h = t.height + padY * 2;
    // A pill on one line, softly rounded once the text wraps.
    const r = Math.min(12, h / 2);
    const fill = id ? 0xffffff : 0xdff8ff;
    const g = this.add.graphics();
    // A soft shadow: a few widening, fainter layers below the bubble.
    for (const [grow, alpha] of [[0, 0.22], [2, 0.12], [4, 0.06]] as const) {
      g.fillStyle(0x000000, alpha).fillRoundedRect(-w / 2 - grow, -h + 3 - grow / 2, w + grow * 2, h + grow, r + grow);
    }
    g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h, w, h, r);
    g.fillTriangle(-5, -1, 5, -1, 0, 5);
    t.setPosition(0, -padY);
    // Its tail just clear of the hat, not floating a head above it.
    const y = -54;
    const bubble = this.add.container(0, y, [g, t]);
    this.hang(id, target, bubble, Math.min(9000, 2500 + text.length * 80));
    // Pop in: up from a little below, a touch small, and settle.
    bubble.setAlpha(0).setScale(0.9).setY(y + 6);
    this.tweens.add({ targets: bubble, alpha: 1, scale: 1, y, duration: 220, ease: 'Back.easeOut' });
  }
  private myBubble?: Phaser.GameObjects.Container;

  /** Put a bubble over a buddy in place of the last one, fading after `ms`. */
  private hang(id: string | null, target: Phaser.GameObjects.Container, b: Phaser.GameObjects.Container, ms: number) {
    target.add(b);
    if (id) { const o = this.others.get(id); if (o) o.bubble = b; } else this.myBubble = b;
    // Drifts up a little as it fades, the way the landing page's bubbles leave.
    this.tweens.add({ targets: b, alpha: 0, y: b.y - 4, delay: ms, duration: 600, onComplete: () => b.destroy() });
  }

  /** A reaction (../reactions): its pixel icon popping up in a bubble, and
   *  the buddy's move to go with it — a sway, a hop, a nod, a shake. */
  react(id: string | null, reaction: Gesture) {
    const o = id ? this.others.get(id) : null;
    const target = id ? o?.rig : this.buddy;
    const sprite = id ? o?.sprite : this.sprite;
    if (!target || !sprite) return;
    (id ? o?.bubble : this.myBubble)?.destroy();

    // The icon, a few screen pixels to each of its own, in a round bubble.
    const { rows, color } = REACTION_ICONS[reaction];
    const px = 3, pad = 6, iw = Math.max(...rows.map((r) => r.length)) * px, ih = rows.length * px;
    const w = iw + pad * 2, h = ih + pad * 2;
    const g = this.add.graphics();
    g.fillStyle(0xfff8e8, 0.96).fillRoundedRect(-w / 2, -h, w, h, 6).lineStyle(2, 0x1c120c, 1).strokeRoundedRect(-w / 2, -h, w, h, 6);
    g.fillStyle(0xfff8e8, 1).fillTriangle(-5, -1, 5, -1, 0, 7);
    g.fillStyle(Phaser.Display.Color.HexStringToColor(color).color, 1);
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') g.fillRect(-iw / 2 + x * px, -h + pad + y * px, px, px); }));
    const b = this.add.container(0, -64, [g]).setScale(0.4);
    this.tweens.add({ targets: b, scale: 1, duration: 220, ease: 'back.out' });
    this.hang(id, target, b, REACTION_MS + 900);

    // The move. Relative to where the sprite stands now (a ride seats it
    // higher), and put back exactly at the end, whatever cut it short.
    this.tweens.killTweensOf(sprite);
    const base = this.reactBase.get(sprite) ?? { x: sprite.x, y: sprite.y, angle: 0, scaleY: sprite.scaleY };
    this.reactBase.set(sprite, base);
    sprite.setPosition(base.x, base.y).setAngle(0).setScale(sprite.scaleX, base.scaleY);
    const done = () => { sprite.setAngle(0).setScale(sprite.scaleX, base.scaleY).setPosition(base.x, base.y); this.reactBase.delete(sprite); };
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { done(); return; }
    const beat = (n: number) => Math.round(REACTION_MS / n / 2);
    switch (reaction) {
      case 'wave': this.tweens.add({ targets: sprite, angle: { from: -7, to: 7 }, duration: beat(3), yoyo: true, repeat: 2, ease: 'sine.inOut', onComplete: done }); break;
      case 'dance':
        this.tweens.add({ targets: sprite, angle: { from: -14, to: 14 }, duration: beat(3), yoyo: true, repeat: 2, ease: 'sine.inOut', onComplete: done });
        this.tweens.add({ targets: sprite, y: base.y - 7, duration: beat(6), yoyo: true, repeat: 5, ease: 'quad.out' });
        break;
      case 'clap': this.tweens.add({ targets: sprite, y: base.y - 3, duration: beat(5), yoyo: true, repeat: 4, ease: 'quad.out', onComplete: done }); break;
      case 'agree': this.tweens.add({ targets: sprite, scaleY: base.scaleY * 0.88, duration: beat(3), yoyo: true, repeat: 2, ease: 'sine.inOut', onComplete: done }); break;
      case 'disagree': this.tweens.add({ targets: sprite, x: { from: base.x - 3, to: base.x + 3 }, duration: beat(5), yoyo: true, repeat: 4, ease: 'sine.inOut', onComplete: done }); break;
      case 'heart': case 'flower': this.tweens.add({ targets: sprite, y: base.y - 9, duration: beat(1.5), yoyo: true, ease: 'quad.out', onComplete: done }); break;
    }
  }
  /** Where a reacting sprite stood before its move. */
  private reactBase = new Map<Dressed, { x: number; y: number; angle: number; scaleY: number }>();

  // ── The playground ──

  /** The game the buddy is at, if any, told to React. */
  private atPlay: string | null = null;

  /** Where to stand for a game: its spot closest to a point (fishing has two). */
  private nearestPlay(game: string, x: number, y: number) {
    return this.meta.plays.filter((p) => p.game === game)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  }

  private checkPlay() {
    let near: string | null = null;
    // The closest play spot in reach — the piano, the stage and the pool table
    // stand close together on Phố đi bộ.
    if (!this.bus) {
      let best = this.tilePx * 2.4;
      for (const p of this.meta.plays) {
        const d = Math.hypot(this.buddy.x - p.x, this.buddy.y - p.y);
        if (d < best) { best = d; near = p.game; }
      }
    }
    if (near === this.atPlay) return;
    this.atPlay = near;
    for (const s of this.signs) s.ring.setVisible(s.game === near && Math.hypot(this.buddy.x - s.x, this.buddy.y - s.y) < this.tilePx * 4);
    this.game.events.emit(WORLD_EVENTS.play, near);
  }

  // ── The food market ──

  /** The stall whose vendor the buddy is at (its dishes' story ids, comma-separated), told to React. */
  private atVendor: string | null = null;

  private checkVendor() {
    let near: string | null = null;
    let best = this.tilePx * 3;                       // the stall is six tiles long
    if (!this.bus) for (const s of this.meta.stalls) {
      const d = Math.hypot(this.buddy.x - s.x, this.buddy.y - s.y);
      if (d < best) { near = s.dishes; best = d; }
    }
    if (near === this.atVendor) return;
    this.atVendor = near;
    this.game.events.emit(WORLD_EVENTS.vendor, near);
  }

  /** A vendor beside each stall, in the gap to its east, facing the square
   *  and swaying a little as they wait for custom. */
  private spawnVendors() {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.vendors = [];
    this.meta.stalls.forEach((s, i) => {
      const dress = VENDOR_DRESS[s.place];
      if (!dress) return;
      const x = s.x + this.tilePx * 3.5, y = s.y - this.tilePx * 0.4;
      const vendor = new Dressed(this, x, y, dress.look, propLayers(dress)).setScale(SCALE).setDepth(DEPTH_BUDDY - 1);
      vendor.playClip('idle', false, 'front');
      this.vendors.push({ sprite: vendor, look: dress.look });
      if (!calm) this.tweens.add({ targets: vendor, y: y - 1, duration: 1100 + (i * 173) % 500, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: (i * 257) % 900 });
    });
  }

  // ── The Focus Zone ──

  /** Whether the buddy can hear the carols by a great Christmas tree, told to React. */
  private byTree = false;

  private checkCarols() {
    // A little further to walk out of earshot than into it, so the edge doesn't stutter.
    const reach = this.tilePx * (this.byTree ? 9 : 8);
    const near = this.festiveUp === 'christmas'
      && GREAT_TREES.some((t) => Math.hypot(this.buddy.x - t.x * this.tilePx, this.buddy.y - t.y * this.tilePx) < reach);
    if (near === this.byTree) return;
    this.byTree = near;
    this.game.events.emit(WORLD_EVENTS.carols, near);
  }

  /** Whether the buddy is at the Focus Zone, told to React. */
  private atFocus = false;

  private checkFocus() {
    const near = !this.bus && this.meta.focus.some((f) => Math.hypot(this.buddy.x - f.x, this.buddy.y - f.y) < this.tilePx * 2.6);
    if (near === this.atFocus) return;
    this.atFocus = near;
    this.game.events.emit(WORLD_EVENTS.focus, near);
  }

  /** Rain across the screen, for focusing to: fine streaks falling at a
   *  slant, the light a little greyer. */
  private rain?: { g: Phaser.GameObjects.Graphics; veil: Phaser.GameObjects.Rectangle; drops: { x: number; y: number; v: number; len: number }[] };

  setRain(on: boolean) {
    if (!on) { this.rain?.g.destroy(); this.rain?.veil.destroy(); this.rain = undefined; return; }
    if (this.rain || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const veil = this.add.rectangle(0, 0, 1, 1, 0x5a6a7a, 0.16).setOrigin(0, 0).setScrollFactor(0).setDepth(DEPTH_OVER + 3);
    const g = this.add.graphics().setScrollFactor(0).setDepth(DEPTH_OVER + 4);
    const drops = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), v: 0.9 + Math.random() * 0.5, len: 0.012 + Math.random() * 0.016 }));
    this.rain = { g, veil, drops };
  }

  /** The rain falls over what's on screen: unscrolled objects are still
   *  zoomed about the screen's middle, so the visible area, in their own
   *  coordinates, is the screen shrunk by the zoom. Drops live in 0–1 of it. */
  private drawRain(dtMs: number) {
    const r = this.rain;
    if (!r) return;
    const cam = this.cameras.main, z = cam.zoom, dt = dtMs / 1000;
    const w = cam.width / z, h = cam.height / z;
    const x0 = (cam.width - w) / 2, y0 = (cam.height - h) / 2;
    r.veil.setPosition(x0, y0).setSize(w, h);
    r.g.clear().lineStyle(1.5 / z * 2, 0xdfe8f2, 0.55);
    for (const d of r.drops) {
      d.y += d.v * dt; d.x -= d.v * dt * 0.18;
      if (d.y > 1) { d.y = -d.len; d.x = Math.random() * 1.1; }
      const x = x0 + d.x * w, y = y0 + d.y * h, len = d.len * h;
      r.g.lineBetween(x, y, x + len * 0.18, y - len);
    }
  }

  /** The stop whose shelter the buddy is at (-1 for none), told to React. */
  private atBusStop = -1;

  private checkBusStop() {
    let near = -1;
    if (!this.bus) {
      this.meta.busStops.forEach((b, i) => {
        if (Math.hypot(this.buddy.x - b.sx, this.buddy.y - b.sy) < this.tilePx * 2.2) near = i;
      });
    }
    if (near === this.atBusStop) return;
    this.atBusStop = near;
    this.game.events.emit(WORLD_EVENTS.busStop, near);
  }

  /** The bus stops, in order: their place ids (for their names). */
  busStops(): string[] {
    return this.meta.busStops.map((b) => b.place);
  }

  /** With a ticket: a bus pulls up on the road nearest the buddy, takes them
   *  aboard and drives the roads to the stop. */
  busTo(dest: number) {
    this.board(dest);
  }

  /** The sightseeing tour (game/busTour): from the stop nearest the buddy,
   *  round every other stop — waiting at each a moment — and back. */
  busTour() {
    const stops = this.meta.busStops;
    if (!stops.length || this.bus) return;
    let from = 0;
    stops.forEach((b, i) => {
      if (Math.hypot(this.buddy.x - b.sx, this.buddy.y - b.sy) < Math.hypot(this.buddy.x - stops[from].sx, this.buddy.y - stops[from].sy)) from = i;
    });
    const order = tourOrder(stops.map((b) => b.place), from);
    this.board(order[0], { next: order.slice(1), of: order.length, waitUntil: 0 });
  }

  /** Get off wherever the bus is now — a ride or a tour cut short. */
  busHopOff() {
    const b = this.bus;
    if (!b) return;
    this.alight(this.clampToWalkable(b.sprite.x, b.sprite.y) ?? { x: b.sprite.x, y: b.sprite.y });
  }

  private board(dest: number, tour?: NonNullable<WorldScene['bus']>['tour']) {
    const stop = this.meta.busStops[dest];
    if (!stop || this.bus) return;
    const path = this.roadTo(this.buddy.x, this.buddy.y, stop);
    if (!path) return;
    for (const v of ['side', 'front', 'back'] as const) {
      const key = `bus-${v}`;
      if (!this.textures.exists(key)) this.textures.addCanvas(key, drawBus(v))?.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    const sprite = this.add.image(path[0].x, path[0].y, 'bus-side').setOrigin(0.5, 0.75).setScale(SCALE).setDepth(DEPTH_BUDDY + 1).setAlpha(0);
    this.tweens.add({ targets: sprite, alpha: 1, duration: 300 });
    this.bus = { sprite, path, i: 0, dest, tour };
    this.route = [];
    this.buddy.setVisible(false);
    this.emitBus(false);
  }

  /** The way by road from (x, y) to a stop, as pixel points. */
  private roadTo(x: number, y: number, stop: { x: number; y: number }) {
    const k = this.tilePx;
    const from = this.nearestRoad(Math.floor(x / k), Math.floor(y / k));
    const tiles = from && this.roadPath(from, [Math.floor(stop.x / k), Math.floor(stop.y / k)]);
    return tiles ? tiles.map(([tx, ty]) => ({ x: (tx + 0.5) * k, y: (ty + 0.5) * k })) : null;
  }

  private emitBus(stopped: boolean) {
    const b = this.bus;
    if (!b) return;
    const place = this.meta.busStops[b.dest].place;
    const ride: BusRide = b.tour
      ? { state: 'touring', place, at: b.tour.of - b.tour.next.length, of: b.tour.of, stopped }
      : { state: 'riding', place };
    this.game.events.emit(WORLD_EVENTS.bus, ride);
  }

  /** Off the bus at `spot`; the bus fades away. */
  private alight(spot: { x: number; y: number }) {
    const b = this.bus;
    if (!b) return;
    this.buddy.setPosition(spot.x, spot.y).setVisible(true);
    const sprite = b.sprite;
    this.tweens.add({ targets: sprite, alpha: 0, duration: 600, delay: 400, onComplete: () => sprite.destroy() });
    this.bus = undefined;
    this.game.events.emit(WORLD_EVENTS.bus, null);
  }

  /** The road tile nearest (tx, ty), searching outward. */
  private nearestRoad(tx: number, ty: number): [number, number] | null {
    const R = this.roadTiles;
    for (let r = 0; r < 30; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (R[ty + dy]?.[tx + dx]) return [tx + dx, ty + dy];
      }
    }
    return null;
  }

  /** The shortest way by road from one tile to another (breadth-first). */
  private roadPath(from: readonly [number, number], to: readonly [number, number]): [number, number][] | null {
    const R = this.roadTiles, h = R.length, w = R[0]?.length ?? 0;
    const prev = new Int32Array(w * h).fill(-1);
    const start = from[1] * w + from[0], goal = to[1] * w + to[0];
    prev[start] = start;
    const q = [start];
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi];
      if (c === goal) break;
      const x = c % w, y = (c - x) / w;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, n = ny * w + nx;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h || prev[n] >= 0 || !R[ny][nx]) continue;
        prev[n] = c;
        q.push(n);
      }
    }
    if (prev[goal] < 0) return null;
    const out: [number, number][] = [];
    for (let c = goal; ; c = prev[c]) { out.push([c % w, Math.floor(c / w)]); if (c === start) break; }
    return out.reverse();
  }

  /** Drive the bus along its path; at the stop, set the buddy down and let
   *  the bus pull away. */
  private moveBus(dtMs: number) {
    const b = this.bus;
    if (!b) return;
    let step = BUS_SPEED * (dtMs / 1000);
    while (step > 0 && b.i < b.path.length - 1) {
      const n = b.path[b.i + 1];
      const d = Math.hypot(n.x - b.sprite.x, n.y - b.sprite.y);
      if (d <= step) { b.sprite.setPosition(n.x, n.y); b.i++; step -= d; continue; }
      b.sprite.x += ((n.x - b.sprite.x) / d) * step;
      b.sprite.y += ((n.y - b.sprite.y) / d) * step;
      const dx = n.x - b.sprite.x, dy = n.y - b.sprite.y;
      const view = Math.abs(dx) >= Math.abs(dy) ? 'side' : dy > 0 ? 'front' : 'back';
      b.sprite.setTexture(`bus-${view}`).setFlipX(view === 'side' && dx < 0);
      step = 0;
    }
    this.buddy.setPosition(b.sprite.x, b.sprite.y);
    if (b.i < b.path.length - 1) return;
    const stop = this.meta.busStops[b.dest];
    // A tour stands at each stop a moment, then drives on to the next.
    if (b.tour && b.tour.next.length) {
      const now = this.time.now;
      if (!b.tour.waitUntil) { b.tour.waitUntil = now + TOUR_STOP_MS; this.emitBus(true); return; }
      if (now < b.tour.waitUntil) return;
      const dest = b.tour.next[0];
      const path = this.roadTo(b.sprite.x, b.sprite.y, this.meta.busStops[dest]);
      if (path) {
        b.tour = { ...b.tour, next: b.tour.next.slice(1), waitUntil: 0 };
        Object.assign(b, { path, i: 0, dest });
        this.emitBus(false);
        return;
      }
    }
    // Arrived: off the bus, which fades away.
    this.alight(this.clampToWalkable(stop.x, stop.y) ?? { x: stop.x, y: stop.y });
  }

  /** Farmers in the rice paddies, in nón lá and working clothes, bent over
   *  the rice — straightening now and then, turning to the next row. Still
   *  for anyone who has asked their system for reduced motion. */
  private spawnFarmers() {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const clothes: [Look['outfit'], string][] = [['aoThe', 'brown'], ['everyday', 'blue'], ['aoThe', 'black'], ['everyday', 'green']];
    this.meta.farmers.forEach((f, i) => {
      const [outfit, outfitColor] = clothes[i % clothes.length];
      const look: Look = { hair: 'longhair', hairColor: 'dark', outfit, outfitColor, hat: 'nonLa' };
      const farmer = new Dressed(this, f.x, f.y, look).setScale(SCALE).setDepth(DEPTH_BUDDY - 1);
      farmer.playClip('idle', false, i % 3 === 0 ? 'side' : i % 3 === 1 ? 'front' : 'back').setFlipX(i % 2 === 1);
      if (calm) return;
      // Bending to the rice and back up.
      this.tweens.add({ targets: farmer, scaleY: SCALE * 0.88, y: f.y + 1, duration: 900 + (i * 137) % 500, yoyo: true, repeat: -1, hold: 1400, repeatDelay: 600, delay: (i * 311) % 1500 });
      // Now and then, a step along the row.
      this.time.addEvent({
        delay: 5000 + (i * 977) % 4000, loop: true, callback: () => {
          const dir = farmer.flipX ? -1 : 1;
          const x = Phaser.Math.Clamp(farmer.x + dir * 10, f.x - 20, f.x + 20);
          if (x === farmer.x) farmer.setFlipX(!farmer.flipX);
          this.tweens.add({ targets: farmer, x, duration: 700 });
        },
      });
    });
  }

  /**
   * The city going about its day, for the eye only (nothing here blocks or
   * can be talked to): people strolling the parks and the walking street,
   * incense smoke at the temples, the fountain's spray, glints on the river,
   * sampans drifting between the bridges, now and then birds crossing. Left
   * out for anyone who has asked their system for reduced motion.
   */
  private spawnAmbient() {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const k = this.tilePx;
    // Strollers: walking one way, then back, each at their own pace.
    this.meta.strolls.forEach((s, i) => {
      const look = keeperLookFor(i + 5);
      const p = this.add.sprite(s.x, s.y, VILLAGERS_KEY, `${look}-walk-0`).setOrigin(0.5, 1).setScale(SCALE * 0.9).setDepth(DEPTH_BUDDY - 1);
      p.play({ key: villagerAnim(this, look, 'walk'), delay: i * 170 });
      this.tinted.push(p);
      const from = i % 2 ? s.to : s.x, to = i % 2 ? s.x : s.to;
      p.setX(from).setFlipX(to < from);
      this.tweens.add({
        targets: p, x: to, duration: (Math.abs(to - from) / (26 + (i % 4) * 6)) * 1000, ease: 'linear',
        yoyo: true, repeat: -1, delay: i * 400,
        onYoyo: () => p.setFlipX(!(to < from)), onRepeat: () => p.setFlipX(to < from),
      });
    });
    // Incense smoke: wisps rising from each burner and fading.
    for (const s of this.meta.smokes) {
      this.time.addEvent({
        delay: 700, loop: true, startAt: Math.random() * 700, callback: () => {
          const w = this.add.circle(s.x + (Math.random() - 0.5) * 4, s.y, 2.5, 0xe8e8ee, 0.55).setDepth(DEPTH_OVER - 1);
          this.tweens.add({ targets: w, y: s.y - 34, x: w.x + (Math.random() - 0.5) * 12, alpha: 0, scale: 2.2, duration: 2600, onComplete: () => w.destroy() });
        },
      });
    }
    // The fountain: drops thrown up and falling back into the basin.
    for (const s of this.meta.sprays) {
      this.time.addEvent({
        delay: 90, loop: true, callback: () => {
          const d = this.add.rectangle(s.x, s.y - 18, 2, 2, 0xdcf0fc).setDepth(DEPTH_BUDDY - 1);
          const dx = (Math.random() - 0.5) * 30;
          this.tweens.add({ targets: d, x: s.x + dx, duration: 700, ease: 'linear' });
          this.tweens.add({ targets: d, y: s.y - 34, duration: 300, ease: 'quad.out', yoyo: true, hold: 0, onComplete: () => d.destroy() });
        },
      });
    }
    // Glints on the river: here and there the light catches the water.
    const spots = this.meta.lanterns;
    if (spots.length) {
      this.time.addEvent({
        delay: 120, loop: true, callback: () => {
          const s = spots[Math.floor(Math.random() * spots.length)];
          const g = this.add.rectangle(s.x + (Math.random() - 0.5) * k * 3, s.y + (Math.random() - 0.5) * k, 6 + Math.random() * 8, 2, 0xffffff, 0).setDepth(DEPTH_BUDDY - 2);
          this.tweens.add({ targets: g, alpha: 0.7, duration: 500, yoyo: true, onComplete: () => g.destroy() });
        },
      });
    }
    // Sampans drifting up and down the stretches between the bridges, bow
    // first: the picture faces left, so it's flipped on the way right.
    const rows = spots.map((s) => s.y).sort((a, b) => a - b);
    const midRow = rows.length ? rows[Math.floor(rows.length / 2)] : 0;
    if (this.textures.exists(SAMPAN_KEY)) for (const [a, b] of [[24, 31], [51, 65], [80, 95]]) {
      const y = midRow + (Math.random() - 0.5) * k * 2;
      const boat = this.add.image(a * k, y, SAMPAN_KEY).setScale(SCALE / 2).setDepth(DEPTH_BUDDY - 2).setFlipX(true);
      this.tinted.push(boat);
      this.tweens.add({ targets: boat, x: b * k, duration: (b - a) * 2600, yoyo: true, repeat: -1, ease: 'sine.inOut', onYoyo: () => boat.setFlipX(false), onRepeat: () => boat.setFlipX(true) });
      this.tweens.add({ targets: boat, y: y + 3, duration: 1400, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }
    // Mist lying over Ngự Bình's pines, drifting slowly to and fro — the
    // hill as Huế's poets see it, half in cloud. Soft-edged, on purpose: the
    // one thing on the map that isn't drawn crisp.
    {
      const mist = 'ambient-mist';
      if (!this.textures.exists(mist)) {
        const cv = document.createElement('canvas');
        cv.width = 256; cv.height = 64;
        const c = cv.getContext('2d')!;
        c.setTransform(1, 0, 0, 0.25, 0, 0);
        const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(0.55, 'rgba(255,255,255,0.45)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g; c.fillRect(0, 0, 256, 256);
        this.textures.addCanvas(mist, cv);
      }
      const { x0, y0, x1, y1 } = NGU_BINH_MIST;
      for (let i = 0; i < 6; i++) {
        const x = (x0 + ((x1 - x0) * (i + 0.5)) / 6) * k, y = (y0 + (y1 - y0) * ((i * 0.37) % 1)) * k;
        const band = this.add.image(x, y, mist).setScale(2 + (i % 3) * 0.6, 1.4).setAlpha(0).setDepth(DEPTH_OVER + 1);
        this.tinted.push(band);
        this.tweens.add({ targets: band, alpha: 0.2 + (i % 2) * 0.1, duration: 4000, delay: i * 700 });
        this.tweens.add({ targets: band, x: x + (i % 2 ? -1 : 1) * 3 * k, duration: 22000 + i * 3000, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      }
    }
    // Birds, now and then, crossing the sky in a loose V.
    this.time.addEvent({
      delay: 16000, loop: true, startAt: 12000, callback: () => {
        const cam = this.cameras.main.worldView;
        const y0 = cam.y + cam.height * (0.15 + Math.random() * 0.3);
        const flock = this.add.container(cam.x - 60, y0).setDepth(DEPTH_OVER + 2);
        for (let i = 0; i < 5; i++) {
          const bird = this.add.graphics();
          bird.lineStyle(2, 0x2a2a30, 0.8).beginPath().moveTo(-5, -2).lineTo(0, 1).lineTo(5, -2).strokePath();
          bird.setPosition(-Math.abs(i - 2) * 14, (i - 2) * 9);
          flock.add(bird);
          this.tweens.add({ targets: bird, scaleY: 0.4, duration: 220 + i * 20, yoyo: true, repeat: -1 });
        }
        this.tweens.add({ targets: flock, x: cam.x + cam.width + 80, y: y0 - 40, duration: 9000, onComplete: () => flock.destroy() });
      },
    });
  }

  /** A few riders on the riverside roads — the north bank's and Lê Lợi on the
   *  south (rows from scripts/generate-hue-map.mjs) — going back and forth at
   *  their own pace, so the streets aren't empty. They don't block anyone. */
  private spawnTraffic() {
    const lanes: [number, Exclude<Ride, 'walk'>, boolean, number][] = [
      // [road row, ride, carries a passenger, speed px/s]
      [52.6, 'bike', false, 70],
      [52.6, 'cyclo', false, 45],
      [66.6, 'cyclo', true, 40],
      [66.6, 'bike', false, 85],
    ];
    lanes.forEach(([row, ride, passenger, speed], i) => {
      const k = SCALE * RIDE_SCALE[ride];
      const x0 = 3 * this.tilePx, x1 = 95 * this.tilePx;
      const start = x0 + ((i * 0.31 + 0.15) % 1) * (x1 - x0);
      const rig = this.add.container(start, row * this.tilePx).setDepth(DEPTH_BUDDY - 1);
      rig.add(this.add.ellipse(0, 3, 30 * RIDE_SCALE[ride], 6, 0x000000, 0.22));
      const img = this.add.image(0, 4, this.rideTexture(ride, 0)).setOrigin(0.5, 1).setScale(k);
      rig.add(img);
      const parts: Phaser.GameObjects.Components.Flip[] = [img];
      const seat = SEAT[ride];
      const person = (x: number, y: number, look: VillagerLook, pedalling: boolean) => {
        const p = this.add.sprite(x * k, 4 + y * k, VILLAGERS_KEY, `${look}-idle-0`).setOrigin(0.5, 1).setScale(SCALE * 0.9);
        p.play({ key: villagerAnim(this, look, pedalling ? 'walk' : 'idle'), delay: i * 130 });
        rig.add(p);
        parts.push(p);
        this.tinted.push(p);
      };
      if (ride === 'bike') person(seat.x, seat.y, keeperLookFor(i + 2), true);
      else {
        if (seat.driver) person(seat.driver.x, seat.driver.y, keeperLookFor(i + 3), true);
        if (passenger) person(seat.x, seat.y, keeperLookFor(i + 1), false);
        const front = drawRideFront(ride);
        if (front) {
          const key = `ride-${ride}-front`;
          if (!this.textures.exists(key)) this.textures.addCanvas(key, front)?.setFilter(Phaser.Textures.FilterMode.NEAREST);
          const f = this.add.image(0, 4, key).setOrigin(0.5, 1).setScale(k);
          rig.add(f);
          parts.push(f);
        }
      }
      this.tinted.push(img);
      this.traffic.push({ rig, img, ride, parts, x0, x1, dir: i % 2 ? -1 : 1, speed });
    });
  }

  /** Ride the traffic along its road, turning at the ends. */
  private moveTraffic(dt: number, turnWheels: boolean) {
    for (const t of this.traffic) {
      let x = t.rig.x + t.dir * t.speed * dt;
      if (x > t.x1 || x < t.x0) { t.dir = -t.dir; x = Phaser.Math.Clamp(x, t.x0, t.x1); }
      t.rig.x = x;
      const left = t.dir < 0;
      // Mirrored, a part on the right of the rig moves to the left of it.
      for (const p of t.parts) {
        const go = p as unknown as Phaser.GameObjects.Image;
        if (go.flipX !== left) { go.setFlipX(left); go.x = -go.x; }
      }
      if (turnWheels) t.img.setTexture(this.rideTexture(t.ride, this.wheelFrame));
    }
  }

  /** A ride's frame as a texture, made once. */
  private rideTexture(ride: Exclude<Ride, 'walk'>, frame: number, view: RideView = 'side'): string {
    const key = `ride-${ride}-${view}-${frame}`;
    if (!this.textures.exists(key)) {
      this.textures.addCanvas(key, drawRide(ride, frame, view))?.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    return key;
  }

  /** Change clothes (back from the tailor's) without rebuilding the world. */
  setDress(look: Look) {
    this.args.dress = look;
    this.sprite?.setLook(look);
  }

  // ── Movement ──

  private canStand(x: number, y: number): boolean {
    const tile = this.tilePx;
    const tx = Math.floor(x / tile);
    const ty = Math.floor(y / tile);
    const row = this.blocked[ty];
    if (row === undefined || row[tx] === undefined) return false;
    return !row[tx];
  }

  /** Nearest standable point to (x, y), searching outward tile by tile. */
  private clampToWalkable(x: number, y: number): { x: number; y: number } | null {
    if (this.canStand(x, y)) return { x, y };
    const tile = this.tilePx;
    const tx = Math.floor(x / tile);
    const ty = Math.floor(y / tile);
    for (let r = 1; r <= 6; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const cx = (tx + dx + 0.5) * tile;
          const cy = (ty + dy + 0.5) * tile;
          if (this.canStand(cx, cy)) return { x: cx, y: cy };
        }
      }
    }
    return null;
  }

  /**
   * Walk to (x, y) along a path around walls and water. The map decides what
   * a trip involves — a bridge, a gate in the citadel wall, the arch through
   * Ngọ Môn — so the route is searched, not assumed.
   */
  private routeTo(x: number, y: number) {
    const target = this.clampToWalkable(x, y);
    if (!target) return;
    const path = this.findPath(this.buddy.x, this.buddy.y, target.x, target.y);
    if (!path) return;
    path.push([target.x, target.y]);
    this.route = this.smoothPath(path);
  }

  /**
   * A* over the collision grid: 8-way, without cutting corners. Returns tile
   * centres in world pixels from just after the start to the goal's tile, or
   * null when the goal can't be reached.
   */
  private findPath(fromX: number, fromY: number, toX: number, toY: number): number[][] | null {
    const tile = this.tilePx;
    const rows = this.blocked.length;
    const cols = this.blocked[0]?.length ?? 0;
    const sx = Math.floor(fromX / tile), sy = Math.floor(fromY / tile);
    const gx = Math.floor(toX / tile), gy = Math.floor(toY / tile);
    if (sx === gx && sy === gy) return [];
    const free = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < cols && ty < rows && !this.blocked[ty][tx];
    const key = (tx: number, ty: number) => ty * cols + tx;
    const h = (tx: number, ty: number) => {
      const dx = Math.abs(tx - gx), dy = Math.abs(ty - gy);
      return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
    };

    const cost = new Float64Array(rows * cols).fill(Infinity);
    const from = new Int32Array(rows * cols).fill(-1);
    const closed = new Uint8Array(rows * cols);
    // Binary heap of [f, key].
    const heap: [number, number][] = [];
    const push = (f: number, k: number) => {
      heap.push([f, k]);
      let i = heap.length - 1;
      while (i > 0) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= heap[i][0]) break;
        [heap[p], heap[i]] = [heap[i], heap[p]];
        i = p;
      }
    };
    const pop = (): number => {
      const top = heap[0][1];
      const last = heap.pop()!;
      if (heap.length > 0) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === i) break;
          [heap[m], heap[i]] = [heap[i], heap[m]];
          i = m;
        }
      }
      return top;
    };

    const start = key(sx, sy);
    cost[start] = 0;
    push(h(sx, sy), start);
    const goal = key(gx, gy);
    while (heap.length > 0) {
      const k = pop();
      if (k === goal) break;
      if (closed[k]) continue;
      closed[k] = 1;
      const tx = k % cols, ty = (k - tx) / cols;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = tx + dx, ny = ty + dy;
          if (!free(nx, ny)) continue;
          if (dx && dy && (!free(tx + dx, ty) || !free(tx, ty + dy))) continue; // no corner cutting
          const nk = key(nx, ny);
          const c = cost[k] + (dx && dy ? Math.SQRT2 : 1);
          if (c < cost[nk]) {
            cost[nk] = c;
            from[nk] = k;
            push(c + h(nx, ny), nk);
          }
        }
      }
    }
    if (from[goal] === -1) return null;

    const path: number[][] = [];
    for (let k = goal; k !== start; k = from[k]) {
      const tx = k % cols;
      path.push([(tx + 0.5) * tile, ((k - tx) / cols + 0.5) * tile]);
    }
    return path.reverse();
  }

  /** Drop waypoints the buddy can skip by walking straight, so a route reads
   *  as a few purposeful legs rather than a staircase of tile centres. */
  private smoothPath(path: number[][]): number[][] {
    const out: number[][] = [];
    let from: number[] = [this.buddy.x, this.buddy.y];
    let i = 0;
    while (i < path.length) {
      let j = path.length - 1;
      while (j > i && !this.clearLine(from, path[j])) j--;
      out.push(path[j]);
      from = path[j];
      i = j + 1;
    }
    return out;
  }

  /** Can the buddy walk straight from a to b? Samples a little wider than a
   *  point so legs don't graze wall corners. */
  private clearLine(a: number[], b: number[]): boolean {
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.ceil(dist / (this.tilePx / 4));
    const pad = this.tilePx * 0.3;
    for (let s = 1; s <= steps; s++) {
      const x = a[0] + ((b[0] - a[0]) * s) / steps;
      const y = a[1] + ((b[1] - a[1]) * s) / steps;
      if (!this.canStand(x - pad, y) || !this.canStand(x + pad, y) || !this.canStand(x, y - pad) || !this.canStand(x, y + pad)) return false;
    }
    return true;
  }

  // ── What the camera sees ──

  /**
   * Stream the high-detail patches near the camera in, nearest first, and on
   * a lite device drop the ones it has walked away from. A slot keeps its 1×
   * crops showing until its own images have loaded, so nothing ever blanks.
   */
  private streamPatches() {
    const slots = this.patchSlots.filter((s) => s.patch);
    if (!slots.length) return;
    const v = this.cameras.main.worldView;
    const pad = this.tilePx * 8;
    const near = (s: PatchSlot, m: number) =>
      s.x * SCALE < v.right + m && (s.x + s.w) * SCALE > v.x - m
      && s.y * SCALE < v.bottom + m && (s.y + s.h) * SCALE > v.y - m;
    const dist = (s: PatchSlot) => Math.hypot((s.x + s.w / 2) * SCALE - v.centerX, (s.y + s.h / 2) * SCALE - v.centerY);
    const cap = this.args.lite ? LITE_PATCHES : Infinity;
    const wanted = new Set(slots.filter((s) => near(s, pad)).sort((a, b) => dist(a) - dist(b)).slice(0, cap));
    // Just out of reach, a patch that's up stays up while there's room — so
    // walking along an edge doesn't load and drop it over and over.
    for (const s of slots) if (s.detail && !wanted.has(s) && wanted.size < cap && near(s, pad * 2)) wanted.add(s);
    for (const s of slots) {
      if (wanted.has(s)) { if (!s.detail && !s.loading) this.loadPatch(s); }
      else if (s.detail && this.args.lite) this.dropPatch(s);   // a desktop keeps what it has
    }
  }

  private patchKeys(p: DetailPatch) {
    return [{ key: `detail-${p.key}-ground`, file: p.ground }, { key: `detail-${p.key}-over`, file: p.over }];
  }

  /**
   * Not through `this.load`: Phaser's loader hands the GPU an image the
   * browser hasn't decoded yet, so each ~1280² PNG decodes inside the upload,
   * on the main thread — 10–30 ms on a laptop, far more on a phone, and on a
   * lite device that's a hitch every time the walk crosses a patch edge.
   * `decode()` does that work off the main thread; what's left is the upload,
   * queued so that only one lands in any frame.
   */
  private loadPatch(s: PatchSlot) {
    s.loading = true;
    const files = this.patchKeys(s.patch!);
    // Landed after the scene moved on (or restarted without this slot).
    const stale = () => !this.sys.isActive() || !this.patchSlots.includes(s);
    Promise.all(files.map((f) => (this.textures.exists(f.key) ? null : decodedImage(`${this.patchDir}${f.file}`))))
      .then(async (imgs) => {
        for (let i = 0; i < files.length; i++) {
          const img = imgs[i];
          if (!img) continue;
          await nextUploadFrame();
          if (stale()) { s.loading = false; return; }   // the sweep asks again if it's still wanted
          if (!this.textures.exists(files[i].key)) this.textures.addImage(files[i].key, img);
        }
        // Showing it costs a few ms more (its first draw) — a frame of its own.
        await nextUploadFrame();
        s.loading = false;
        if (!stale()) this.showPatch(s);
      })
      // A patch that won't load stays `loading`, so the sweep doesn't retry it
      // four times a second; its 1× crops keep covering that part of the map.
      .catch((err) => console.warn('[world] detail patch failed', err));
  }

  private showPatch(s: PatchSlot) {
    const [g, o] = this.patchKeys(s.patch!).map(({ key }) => {
      if (!this.textures.exists(key)) return null;
      this.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
      return this.add.image(s.x * SCALE, s.y * SCALE, key).setOrigin(0, 0).setScale(SCALE / 2);
    });
    g?.setDepth(-0.5);
    if (o) {
      o.setDepth(DEPTH_OVER + 0.01);
      if (!this.pal.light) o.setTint(NIGHT_TINT);
      this.tinted.push(o);
    }
    s.detail = [g, o].filter((i): i is Phaser.GameObjects.Image => !!i);
    for (const b of s.base) b.setVisible(false);
  }

  private dropPatch(s: PatchSlot) {
    if (!s.detail) return;
    for (const img of s.detail) {
      // In place: buildExtras and buildFestive hold this same array.
      const i = this.tinted.indexOf(img);
      if (i >= 0) this.tinted.splice(i, 1);
      img.destroy();
    }
    s.detail = null;
    for (const b of s.base) b.setVisible(true);
    for (const { key } of this.patchKeys(s.patch!)) if (this.textures.exists(key)) this.textures.remove(key);
  }

  /**
   * Pause what loops forever off-screen — lanterns, vendors, boats, rings,
   * scenery clips — and resume it on the way back. Nobody sees them, and on a
   * phone dozens of idle tweens and clips are real CPU every frame. A wide
   * margin, so nothing visibly starts up as it scrolls in.
   */
  private cullAmbient() {
    const v = this.cameras.main.worldView, m = this.tilePx * 20;
    const seen = (go: { x: number; y: number; parentContainer?: Phaser.GameObjects.Container | null }) => {
      const c = go.parentContainer;
      const x = c ? c.x + go.x : go.x, y = c ? c.y + go.y : go.y;
      return x > v.x - m && x < v.right + m && y > v.y - m && y < v.bottom + m;
    };

    const tweens = this.tweens.getTweens();
    for (const tw of tweens) {
      if (!tw.isInfinite) continue;   // one-offs finish (and often destroy) on their own
      const shown = tw.targets.some((t) =>
        !(t instanceof Phaser.GameObjects.GameObject)
        || ((t as Phaser.GameObjects.Image).displayWidth ?? 0) > v.width   // the night lights: the whole map
        || seen(t as Phaser.GameObjects.Image));
      if (shown) { if (this.culledTweens.delete(tw)) tw.resume(); }
      else if (!tw.paused) { this.culledTweens.add(tw); tw.pause(); }
    }
    if (this.culledTweens.size) {
      const live = new Set(tweens);
      for (const tw of this.culledTweens) if (!live.has(tw)) this.culledTweens.delete(tw);
    }

    for (const go of this.sys.updateList.getActive()) {
      if (!(go instanceof Phaser.GameObjects.Sprite)) continue;
      if (seen(go)) { if (this.culledSprites.delete(go)) go.anims.resume(); }
      else if (go.anims.isPlaying && !go.anims.isPaused) { this.culledSprites.add(go); go.anims.pause(); }
    }
    for (const sp of this.culledSprites) if (!sp.scene) this.culledSprites.delete(sp);   // destroyed
  }

  update(time: number, dtMs: number) {
    if (!this.ready) return;
    const dt = Math.min(dtMs / 1000, 0.05);
    const follow = 1 - Math.pow(1 - FOLLOW_LERP, Math.min(dtMs, 100) / (1000 / 60));
    this.cameras.main.setLerp(follow, follow);

    if (time - this.sweepClock > SWEEP_MS) {
      this.sweepClock = time;
      this.streamPatches();
      this.cullAmbient();
    }

    // Animals amble toward a target, pause, then pick a new one near home —
    // unless they're off-screen, where nobody's watching them graze.
    for (const a of this.animals) {
      if (this.culledSprites.has(a.sprite)) continue;
      if (a.pause > 0) { a.pause -= dtMs; continue; }
      const dx = a.tx - a.sprite.x, dy = a.ty - a.sprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) {
        a.pause = 1000 + Math.random() * 3000;         // graze a while
        for (let t = 0; t < 12; t++) {
          const nx = a.hx + (Math.random() - 0.5) * a.cfg.range;
          const ny = a.hy + (Math.random() - 0.5) * a.cfg.range;
          if (this.canStand(nx, ny)) { a.tx = nx; a.ty = ny; break; }
        }
      } else {
        const nx = a.sprite.x + (dx / dist) * a.cfg.speed * dt;
        const ny = a.sprite.y + (dy / dist) * a.cfg.speed * dt;
        if (this.canStand(nx, ny)) {
          a.sprite.setPosition(nx, ny);
          a.sprite.setFlipX(dx < 0);
        } else {
          a.pause = 400; a.tx = a.sprite.x; a.ty = a.sprite.y;   // blocked — repick next tick
        }
      }
    }

    this.moveOthers(dt);
    // On the bus, the buddy goes with it, and walks nowhere.
    this.moveBus(dtMs);
    this.checkBusStop();
    this.checkFocus();
    this.checkCarols();
    this.checkPlay();
    this.checkVendor();
    this.drawRain(dtMs);
    const onBus = !!this.bus;

    let vx = 0, vy = 0;
    const left = this.cursors.left.isDown || this.wasd.A.isDown;
    const right = this.cursors.right.isDown || this.wasd.D.isDown;
    const up = this.cursors.up.isDown || this.wasd.W.isDown;
    const down = this.cursors.down.isDown || this.wasd.S.isDown;

    if (onBus) {
      // Riding: nothing to do but look out of the window.
    } else if (left || right || up || down) {
      this.route = []; // keyboard overrides tap-to-walk
      vx = (right ? 1 : 0) - (left ? 1 : 0);
      vy = (down ? 1 : 0) - (up ? 1 : 0);
      const len = Math.hypot(vx, vy) || 1;
      vx = (vx / len) * SPEED * RIDE_SPEED[this.ride];
      vy = (vy / len) * SPEED * RIDE_SPEED[this.ride];
    } else if (this.route.length > 0) {
      const [tx, ty] = this.route[0];
      const dx = tx - this.buddy.x, dy = ty - this.buddy.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 6) {
        this.route.shift();
      } else {
        vx = (dx / dist) * SPEED * RIDE_SPEED[this.ride];
        vy = (dy / dist) * SPEED * RIDE_SPEED[this.ride];
      }
    }

    // Walls: slide along them instead of stopping dead.
    const nx = this.buddy.x + vx * dt;
    const ny = this.buddy.y + vy * dt;
    if (this.canStand(nx, ny)) this.buddy.setPosition(nx, ny);
    else if (this.canStand(nx, this.buddy.y)) this.buddy.setX(nx);
    else if (this.canStand(this.buddy.x, ny)) this.buddy.setY(ny);

    const moving = vx !== 0 || vy !== 0;
    if (moving) {
      this.facing = Math.abs(vx) >= Math.abs(vy)
        ? (vx > 0 ? 'right' : 'left')
        : (vy > 0 ? 'down' : 'up');
    }
    this.applyAnim(moving);
    // Turn the wheels — the buddy's while moving, the traffic's always.
    const turn = time - this.wheelClock > 110;
    if (turn) {
      this.wheelClock = time;
      this.wheelFrame = 1 - this.wheelFrame;
      if (this.rideImage && moving) this.dressRide();
    }
    this.moveTraffic(dt, turn);

    // ── Gates ── stepping over a door's line carries you into the next area.
    if (!this.crossing && this.areas.length > 1) {
      const idx = this.areaIndexFor(this.buddy.y);
      if (idx !== this.areaIndex) this.crossGate(idx);
    }

    // Feed the minimap and live presence (throttled — they only need a rough
    // position), and in local development the position readout. Only on a
    // change: every `moved` re-renders React, so an idle buddy sends none.
    const moved = `${Math.round(this.buddy.x)},${Math.round(this.buddy.y)},${this.areaIndex},${this.facing},${moving}`;
    if (moved !== this.lastMoved && time - this.lastMoveEmit > 100) {
      this.lastMoveEmit = time;
      this.lastMoved = moved;
      this.game.events.emit(WORLD_EVENTS.moved, {
        x: this.buddy.x, y: this.buddy.y, areaIndex: this.areaIndex, facing: this.facing, moving,
      });
      if (import.meta.env.DEV) this.game.events.emit(WORLD_EVENTS.debug, this.debugPosition());
    }

    const hasRoute = this.route.length > 0;
    this.targetMark.setVisible(hasRoute);
    if (hasRoute) {
      const [tx, ty] = this.route[this.route.length - 1];
      this.targetMark.setPosition(tx, ty);
    }

    // Nearest station within reach → tell React (rare change).
    let best: KeeperNode | null = null;
    let bestD = REACH;
    for (const n of this.nodes) {
      const d = Math.hypot(n.x - this.buddy.x, n.y - this.buddy.y);
      if (d < bestD) { best = n; bestD = d; }
    }
    const id = best?.id ?? null;
    if (id !== this.nearestId) {
      const prev = this.nodes.find((n) => n.id === this.nearestId);
      if (prev) {
        prev.ring.setVisible(false);
        this.tweens.add({ targets: prev.root, scale: 1, duration: 150 });
      }
      if (best) {
        best.ring.setVisible(true);
        this.tweens.add({ targets: best.root, scale: 1.12, duration: 150, ease: 'back.out' });
      }
      this.nearestId = id;
      this.game.events.emit(WORLD_EVENTS.near, id);
    }

    // The named place being walked through → its label lights, React tells
    // its story.
    let place: (typeof this.labels)[number] | null = null;
    let placeD = PLACE_REACH;
    for (const l of this.labels) {
      if (!l.place) continue;
      const d = Math.hypot(l.text.x + l.text.width / 2 - this.buddy.x, l.text.y - this.buddy.y);
      if (d < placeD) { place = l; placeD = d; }
    }
    const placeId = place?.place ?? null;
    if (placeId !== this.litPlace) {
      for (const l of this.labels) {
        if (!l.place) continue;
        const on = l.place === placeId;
        l.text.setColor(on ? LABEL_LIT : this.pal.zones[l.theme].labelCss);
        this.tweens.add({ targets: l.text, alpha: on ? 1 : LABEL_REST, scale: on ? 1.12 : 1, duration: 220, ease: 'quad.out' });
      }
      this.litPlace = placeId;
      this.game.events.emit(WORLD_EVENTS.landmark, placeId);
    }
  }
}
