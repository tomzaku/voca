import { describe, expect, it } from 'vitest';
import { GIFTS, REACTIONS, STICKERS } from './reactions';
import {
  BACKS, DEFAULT_LOOK, FACES, GARMENTS, GARMENT_IDS, HAIR_COLORS, HAIR_STYLES, HATS, SETS, SET_IDS,
  lookLayers, parseLook, starterLook, wearGarment, wearsSet, type Look,
} from './wardrobe';

describe('lookLayers', () => {
  it('draws the body in its garment and colour, then the hair, then the hat', () => {
    expect(lookLayers({ hair: 'longhair', hairColor: 'brown', outfit: 'aoDai', outfitColor: 'purple', hat: 'none' }))
      .toEqual(['body.aoDai.purple', 'hair.longhair.brown']);
  });
  it('trims the hair to the crown under a hat', () => {
    expect(lookLayers({ hair: 'spikeyhair', hairColor: 'grey', outfit: 'aoThe', outfitColor: 'black', hat: 'khanDong' }))
      .toEqual(['body.aoThe.black', 'hair.spikeyhair.grey.hat', 'hat.khanDong']);
  });
  it('keeps the hair whole under what’s worn in it, and puts the hat over the glasses', () => {
    const look = { ...DEFAULT_LOOK, hair: 'bun', hat: 'lotus', face: 'glasses' } as const;
    expect(lookLayers(look)).toEqual(['body.everyday.red', 'hair.bun.dark', 'face.glasses', 'hat.lotus']);
  });
  it('has every option drawn on the sheet, bare-headed and hatted', async () => {
    const { layers } = (await import('./wardrobe-layers.json')).default;
    const drawn = new Set(layers);
    const looks: Look[] = [
      ...GARMENT_IDS.flatMap((outfit) => GARMENTS[outfit].map((outfitColor) => ({ ...DEFAULT_LOOK, outfit, outfitColor }))),
      ...HAIR_STYLES.flatMap((hair) => HAIR_COLORS.flatMap((hairColor) => HATS.map((hat) => ({ ...DEFAULT_LOOK, hair, hairColor, hat })))),
      ...BACKS.map((back) => ({ ...DEFAULT_LOOK, back })),
      ...FACES.map((face) => ({ ...DEFAULT_LOOK, face })),
    ];
    expect(looks.flatMap((look) => lookLayers(look)).filter((l) => !drawn.has(l))).toEqual([]);
  });
  it('acts a reaction out under the glasses, with a mood drawn for every one', async () => {
    const { layers } = (await import('./wardrobe-layers.json')).default;
    expect(lookLayers({ ...DEFAULT_LOOK, face: 'glasses' }, 'heart')).toEqual(['body.everyday.red', 'mood.heart', 'face.glasses']);
    for (const g of [...REACTIONS, ...GIFTS]) expect(layers).toContain(`mood.${g}`);
  });
  it('leaves the hair out when bald', () => {
    expect(lookLayers(DEFAULT_LOOK)).toEqual(['body.everyday.red']);
  });
});

describe('reaction stickers', () => {
  it('are even pictures in colours of their own palette', () => {
    for (const [name, { palette, rows, alt }] of Object.entries(STICKERS)) {
      if (alt) expect(alt.length, name).toBe(rows.length);
      for (const row of [...rows, ...(alt ?? [])]) {
        expect(row.length, name).toBe(rows[0].length);
        for (const c of row) if (c !== '.') expect(palette, `${name}: ${c}`).toHaveProperty([c]);
      }
    }
  });
});

describe('sets', () => {
  it('survive being saved, and are only themselves', () => {
    for (const id of SET_IDS) {
      const look = parseLook({ ...DEFAULT_LOOK, ...SETS[id] });
      expect(look).toEqual({ ...DEFAULT_LOOK, ...SETS[id] });
      expect(SET_IDS.filter((s) => wearsSet(look, s))).toEqual([id]);
    }
  });
  it('hides the hair under a hood that covers it', () => {
    expect(lookLayers({ ...DEFAULT_LOOK, hair: 'straight', ...SETS.ninja })).toEqual(['body.ninja.black', 'back.katana', 'hat.ninjaHood']);
  });
});

describe('wearGarment', () => {
  it('keeps the colour when the new garment comes in it', () => {
    expect(wearGarment({ ...DEFAULT_LOOK, outfitColor: 'blue' }, 'aoDai').outfitColor).toBe('blue');
  });
  it('starts on the garment’s first colour otherwise', () => {
    expect(wearGarment({ ...DEFAULT_LOOK, outfitColor: 'red' }, 'aoThe').outfitColor).toBe('black');
  });
});

describe('starterLook', () => {
  const many = (christmas: boolean) => Array.from({ length: 500 }, () => starterLook(christmas));
  it('is always a look the wardrobe can draw, with hair', async () => {
    const { layers } = (await import('./wardrobe-layers.json')).default;
    for (const look of many(true)) {
      expect(parseLook(look)).toEqual(look);
      expect(look.hair).not.toBe('none');
      for (const layer of lookLayers(look)) expect(layers).toContain(layer);
    }
  });
  it('varies every part', () => {
    const looks = many(false);
    for (const part of ['hair', 'hairColor', 'outfit', 'outfitColor', 'hat', 'back', 'face'] as const) {
      expect(new Set(looks.map((l) => l[part])).size, part).toBeGreaterThan(2);
    }
  });
  it('keeps the Santa hat for Christmas', () => {
    expect(many(false).some((l) => l.hat === 'santa')).toBe(false);
  });
});

describe('parseLook', () => {
  it('keeps what it knows and defaults the rest', () => {
    expect(parseLook({ hair: 'longhair', outfit: 'ballgown', hat: 7 })).toEqual({ ...DEFAULT_LOOK, hair: 'longhair' });
  });
  it('puts a garment in a colour it comes in', () => {
    expect(parseLook({ outfit: 'aoThe', outfitColor: 'pink' })).toMatchObject({ outfit: 'aoThe', outfitColor: 'black' });
  });
  it('dresses you in the default from nothing', () => {
    expect(parseLook(null)).toEqual(DEFAULT_LOOK);
  });
});

describe('keepers’ dress', () => {
  it('uses only layers the wardrobe atlas has', async () => {
    const { KEEPER_DRESS, propLayers } = await import('./keeperLooks');
    const { layers } = (await import('./wardrobe-layers.json')).default;
    for (const [skill, d] of Object.entries(KEEPER_DRESS)) {
      for (const layer of [...lookLayers(d.look), ...propLayers(d)]) expect(layers, `${skill}: ${layer}`).toContain(layer);
    }
  });
});
