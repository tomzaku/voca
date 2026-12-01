"""Grok paints Huế's ordinary houses, four different ones to a sheet, over
the code art's house; split and fitted like the trees (art/trees/run.py).

    python art/houses/run.py refs | gen [sheet…] | fit [sheet…]
    → scripts/hue/hd/drawn/variants/<group>-<n>.png"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'scripts', 'hue', 'hd', 'drawn', 'variants')
PY = os.path.expanduser('~/.venvs/sprite-forge/bin/python')
ROUTE = os.path.expanduser('~/.claude/plugins/marketplaces/agent-sprite-forge/skills/generate2dmedia/scripts/route_media.py')

# sheet: (code art, group, detail w, h, what, first variant number)
SHEETS = {
    'house3-a': ('house3-a', 'house3', 96, 96, 'small one-storey houses of a Huế neighbourhood with terracotta red and orange tiled roofs, cream and pale yellow stucco walls, wooden doors and shuttered windows; vary them — one with a little porch, one with potted plants, one with a small shop awning, one with a balcony rail', 0),
    'house3-b': ('house3-b', 'house3', 96, 96, 'small French-colonial-era townhouses of Huế with blue, teal and green painted roofs and pastel yellow, peach and mint stucco walls, tall green-shuttered windows; vary them — a plain one, one with an arched door, one with a tiny balcony, one with flower boxes', 4),
    'house3-c': ('house3-c', 'house3', 96, 96, 'small traditional Huế village houses (nhà rường) with dark grey yin-yang clay tile roofs and curled ridge ends, whitewashed walls, dark wooden doors and lattice windows; vary them — one with a red lantern by the door, one with a bonsai pot, one with a wooden veranda, one with a bamboo blind', 8),
    'house4-a': ('house4', 'house4', 128, 128, 'larger houses of old Huế: two-storey shophouses and family homes with terracotta or dark tiled roofs, cream, ochre and pale yellow stucco walls, green or brown wooden shutters, a ground-floor door with a little awning or columns; vary them — balconies, porches, plants, roof shapes', 0),
    'house4-b': ('house4', 'house4', 128, 128, 'larger houses of Huế: a French-colonial villa with a hipped roof and arched windows, a two-storey townhouse with a wrought-iron balcony, a traditional house with a tiled veranda on wooden columns, a pastel shophouse with a striped awning', 4),
    'garden4': ('garden4', 'garden4', 128, 128, 'traditional garden houses of Kim Long, Huế (nhà rường): carved dark wooden walls and doors, lattice windows, a heavy dark tiled roof with curled ridge ends, a stone step with flower pots; vary them — different doors, verandas, ridge ornaments, potted plants', 0),
}

PROMPT = """Pixel art sprite sheet for a cozy top-down farming-RPG town map of Huế, Vietnam: four different {what}.

The reference shows the layout and the size: four cells, one house in each, seen from the front at the same slight top-down angle, standing on the bottom of its cell, the same size and proportions as the reference house. Paint FOUR DIFFERENT houses, each whole inside its own cell, not touching the others.

Style: crisp pixel art with a limited palette, clean dark 1-pixel outline, soft light from the upper left, readable small details, no blur, no noise. No writing, letters or signs with text. Background: one flat solid magenta (#FF00FF) everywhere outside the houses — no ground, no grass, no shadow, no people, no grid lines, no border."""

def refs():
    for n, (code, _, w, h, what, _) in SHEETS.items():
        im = Image.open(os.path.join(HERE, 'code', f'{code}.png')).convert('RGBA')
        W, H = 1024, 1024; cw, ch = W // 2, H // 2
        s = max(1, int(min(0.8 * cw / im.width, 0.8 * ch / im.height)))
        big = im.resize((im.width * s, im.height * s), Image.NEAREST)
        bg = Image.new('RGBA', (W, H), (255, 0, 255, 255))
        for c in range(2):
            for r in range(2):
                bg.alpha_composite(big, (c * cw + (cw - big.width) // 2, r * ch + ch - big.height - ch // 20))
        d = os.path.join(HERE, n); os.makedirs(d, exist_ok=True)
        bg.convert('RGB').save(os.path.join(d, 'ref.png'))
        open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8').write(PROMPT.format(what=what))
        print(n, s)

def take_dir(n):
    k = 1
    while os.path.exists(os.path.join(HERE, n, f'take{k}')): k += 1
    return os.path.join(HERE, n, f'take{k}')

def gen(n):
    out = take_dir(n)
    r = subprocess.run([PY, ROUTE, 'image', '--route', 'xai', '--prompt-file', os.path.join(HERE, n, 'prompt.txt'),
                        '--reference', os.path.join(HERE, n, 'ref.png'), '--size', '1024x1024', '--out-dir', out],
                       cwd=ROOT, capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [''])[-1]
    return n, os.path.basename(out), 'ok' if '"status":"ok"' in last else (last or r.stderr[-300:])

def latest(n):
    takes = sorted((d for d in os.listdir(os.path.join(HERE, n)) if d.startswith('take')), key=lambda d: int(d[4:]))
    t = os.path.join(HERE, n, takes[-1])
    return next(os.path.join(t, f) for f in os.listdir(t) if f.startswith('generated.'))

def fit(n):
    _, group, W, H, _, first = SHEETS[n]
    im = Image.open(latest(n)).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)
    rgba = Image.fromarray(np.dstack([a, np.where(key, 0, 255)]).astype(np.uint8), 'RGBA')
    cw, ch = im.width / 2, im.height / 2
    os.makedirs(OUT, exist_ok=True)
    k = first
    for rr in range(2):
        for c in range(2):
            cell = rgba.crop((round(c * cw), round(rr * ch), round((c + 1) * cw), round((rr + 1) * ch)))
            bb = cell.getbbox()
            if not bb: continue
            cell = cell.crop(bb)
            # Full width, as the buildings: the lot is what the map planned for.
            w, h = W, min(H, round(cell.height * W / cell.width))
            p = np.asarray(cell).astype(np.float32); p[..., :3] *= p[..., 3:4] / 255
            small = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)).astype(np.float32)
            al = small[..., 3]
            rgb = np.clip(np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0), 0, 255)
            R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
            solid = al > 110
            # The backdrop bleeds purple into the outline: at the edge, purple is outline.
            edge = solid & ~(np.roll(solid, 1, 0) & np.roll(solid, -1, 0) & np.roll(solid, 1, 1) & np.roll(solid, -1, 1))
            rgb[edge & (R - G > 30) & (B - G > 30)] = (34, 26, 24)
            res = Image.fromarray(np.dstack([rgb, np.where(solid, 255, 0)]).astype(np.uint8), 'RGBA')
            out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            out.alpha_composite(res, (0, H - h))
            out.save(os.path.join(OUT, f'{group}-{k}.png')); k += 1
    print(n, k - first)

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:] or list(SHEETS)
    if cmd == 'refs': refs()
    elif cmd == 'gen':
        with ThreadPoolExecutor(4) as ex:
            for res in ex.map(gen, args): print(*res, flush=True)
    elif cmd == 'fit':
        for n in args: fit(n)
