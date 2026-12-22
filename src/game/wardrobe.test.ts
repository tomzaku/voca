import { describe, expect, it } from 'vitest';
import { DEFAULT_LOOK, lookLayers, parseLook, starterLook, wearGarment } from './wardrobe';

describe('lookLayers', () => {
  it('draws the body in its garment and colour, then the hair, then the hat', () => {
    expect(lookLayers({ hair: 'longhair', hairColor: 'brown', outfit: 'aoDai', outfitColor: 'purple', hat: 'none' }))
      .toEqual(['body.aoDai.purple', 'hair.longhair.brown']);
  });
  it('trims the hair to the crown under a hat', () => {
    expect(lookLayers({ hair: 'spikeyhair', hairColor: 'grey', outfit: 'aoThe', outfitColor: 'black', hat: 'khanDong' }))
      .toEqual(['body.aoThe.black', 'hair.spikeyhair.grey.hat', 'hat.khanDong']);
  });
  it('leaves the hair out when bald', () => {
    expect(lookLayers(DEFAULT_LOOK)).toEqual(['body.everyday.red']);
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
    for (const part of ['hair', 'hairColor', 'outfit', 'outfitColor', 'hat', 'back'] as const) {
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
