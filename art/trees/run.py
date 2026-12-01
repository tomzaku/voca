"""Four Grok variants of each tree kind on one image, split and fitted.

    python art/trees/run.py refs        # refs + prompts from art/trees/code/
    python art/trees/run.py gen [kind…] # one take each (paid)
    python art/trees/run.py fit [kind…] # → scripts/hue/hd/drawn/trees/<kind>-<n>.png"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'scripts', 'hue', 'hd', 'drawn', 'trees')
PY = os.path.expanduser('~/.venvs/sprite-forge/bin/python')
ROUTE = os.path.expanduser('~/.claude/plugins/marketplaces/agent-sprite-forge/skills/generate2dmedia/scripts/route_media.py')

# kind: (detail size w, h, what it is)
KINDS = {
    'leaf': (64, 64, 'a round leafy shade tree with fresh mid-green foliage, as planted along Huế\'s streets'),
    'deep': (64, 64, 'a dense round tree with dark green foliage, like a mango or jackfruit tree in a Huế garden'),
    'lilac': (64, 64, 'a bằng lăng tree (Lagerstroemia, the purple crape myrtle that lines Huế\'s streets in summer), its crown covered in lilac-purple blossom'),
    'flame': (64, 64, 'a phượng vĩ tree (royal poinciana, Huế\'s flame tree) with a wide umbrella crown of feathery leaves covered in scarlet-orange blossom'),
    'bang': (64, 64, 'a cây bàng (Indian almond tree) with its branches in flat horizontal tiers, big glossy green leaves'),
    'bangRed': (64, 64, 'a cây bàng (Indian almond tree) in the cool season, its flat horizontal tiers of big leaves turned red and orange'),
    'bamboo': (64, 64, 'a clump of tall green bamboo, jointed stems and feathery leaves, as grows round the villages of Huế'),
    'palm': (64, 64, 'an areca or coconut palm, a slender ringed trunk and a crown of arching fronds'),
    'frangipani': (64, 64, 'a frangipani tree (hoa sứ, planted at Huế\'s pagodas and tombs): thick grey twisting branches with clusters of leaves at the tips and white flowers with yellow centres'),
    'willow': (64, 64, 'a weeping willow by the water, long hanging green strands'),
    'grand': (96, 96, 'a grand old shade tree: ONE huge wide dome-shaped crown of dense deep green leaf clusters, much wider than tall, sitting low on a SHORT thick trunk whose roots spread into the ground — not a bonsai, not a pine, no separate floating clumps'),
    'banyan': (96, 96, 'an ancient banyan tree (cây đa, the village tree of Vietnam) with a vast spreading crown and aerial roots hanging down around a massive gnarled trunk'),
    'bush': (32, 32, 'a low round garden shrub that sits right on the ground — NO trunk, no stem, just a mound of leaves as wide as it is tall, filling its cell; two plain green, two flowering with a few blossoms (hibiscus red, bougainvillea pink)'),
    'pine': (32, 64, 'a slender pine tree (thông, as on Huế\'s hills and royal tombs), a narrow conical crown of dark needles in tiers'),
}

PROMPT = """Pixel art sprite sheet for a cozy top-down farming-RPG town map of Huế, Vietnam: four different individual trees of one kind, {what}.

The reference shows the layout: four cells, one tree in each, standing on the bottom of its cell, the same size as the reference tree. Paint FOUR DIFFERENT individuals — vary the crown shape, size, lean, branch structure and the placement of leaf clumps{bloom} — so they don't look copied, but keep them the same kind, the same style and roughly the same size as the reference.

Style: crisp pixel art with a limited palette, clean dark 1-pixel outline, soft light from the upper left, clustered leaf shapes with a few highlight pixels, no blur, no anti-aliased gradients, no noise. Each tree whole inside its own cell, not touching the others. Background: one flat solid magenta (#FF00FF) everywhere outside the trees — no ground, no grass, no shadow, no text, no grid lines, no border."""

def layout(k):
    w, h, _ = KINDS[k]
    return ('1536x1024', 4, 1) if h > w else ('1024x1024', 2, 2)

def refs():
    for k, (w, h, what) in KINDS.items():
        src = os.path.join(HERE, 'code', f'{"grand" if k == "banyan" else k}.png')
        im = Image.open(src).convert('RGBA')
        size, cols, rows = layout(k)
        W, H = map(int, size.split('x'))
        cw, ch = W // cols, H // rows
        s = max(1, int(min(0.8 * cw / im.width, 0.8 * ch / im.height)))
        big = im.resize((im.width * s, im.height * s), Image.NEAREST)
        bg = Image.new('RGBA', (W, H), (255, 0, 255, 255))
        for c in range(cols):
            for r in range(rows):
                bg.alpha_composite(big, (c * cw + (cw - big.width) // 2, r * ch + ch - big.height - ch // 20))
        d = os.path.join(HERE, k); os.makedirs(d, exist_ok=True)
        bg.convert('RGB').save(os.path.join(d, 'ref.png'))
        bloom = ' and blossom' if k in ('lilac', 'flame', 'frangipani', 'bush') else ''
        open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8').write(PROMPT.format(what=what, bloom=bloom))
        print(k, size, cols, rows, s)

def take_dir(k):
    n = 1
    while os.path.exists(os.path.join(HERE, k, f'take{n}')): n += 1
    return os.path.join(HERE, k, f'take{n}')

def gen(k):
    out = take_dir(k)
    r = subprocess.run([PY, ROUTE, 'image', '--route', 'xai', '--prompt-file', os.path.join(HERE, k, 'prompt.txt'),
                        '--reference', os.path.join(HERE, k, 'ref.png'), '--size', layout(k)[0], '--out-dir', out],
                       cwd=ROOT, capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [''])[-1]
    return k, os.path.basename(out), 'ok' if '"status":"ok"' in last else (last or r.stderr[-300:])

def latest(k):
    takes = sorted((d for d in os.listdir(os.path.join(HERE, k)) if d.startswith('take')), key=lambda d: int(d[4:]))
    t = os.path.join(HERE, k, takes[-1])
    return next(os.path.join(t, f) for f in os.listdir(t) if f.startswith('generated.'))

def key(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)

def fit(k):
    W, H, _ = KINDS[k]
    _, cols, rows = layout(k)
    im = Image.open(latest(k)).convert('RGB')
    a = np.asarray(im).astype(np.float32)
    rgba = Image.fromarray(np.dstack([a, np.where(key(a), 0, 255)]).astype(np.uint8), 'RGBA')
    cw, ch = im.width / cols, im.height / rows
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for r in range(rows):
        for c in range(cols):
            cell = rgba.crop((round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch)))
            # Drop specks: keep the cell's largest blob's bounding box.
            bb = cell.getbbox()
            if not bb: continue
            cell = cell.crop(bb)
            s = min(W / cell.width, H / cell.height)
            w, h = max(1, round(cell.width * s)), max(1, round(cell.height * s))
            p = np.asarray(cell).astype(np.float32); p[..., :3] *= p[..., 3:4] / 255
            small = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)).astype(np.float32)
            al = small[..., 3]
            rgb = np.clip(np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0), 0, 255)
            R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
            bled = (R - G > 45) & (B - G > 45) & (B > 90)
            if k in ('lilac', 'bush'): bled &= (R > 200) & (B > 200) & (G < 90)   # their own pinks and purples stay
            rgb[bled] = (34, 26, 24)
            # Brown that picked up the backdrop's tint reads purple: put it back to bark.
            if k not in ('lilac', 'bush', 'frangipani'):
                tint = (R - G > 25) & (B - G > 10) & (B > R * 0.45)
                rgb[tint] = rgb[tint] * [0.9, 0.75, 0.55] + [12, 8, 2]
            res = Image.fromarray(np.dstack([rgb, np.where(al > 110, 255, 0)]).astype(np.uint8), 'RGBA')
            canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            canvas.alpha_composite(res, ((W - w) // 2, H - h))
            canvas.save(os.path.join(OUT, f'{k}-{n}.png')); n += 1
    print(k, n)

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:] or list(KINDS)
    if cmd == 'refs': refs()
    elif cmd == 'gen':
        with ThreadPoolExecutor(7) as ex:
            for res in ex.map(gen, args): print(*res, flush=True)
    elif cmd == 'fit':
        for k in args: fit(k)
