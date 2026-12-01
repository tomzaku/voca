"""Grok repaints the river's boats: the dragon boat moored at its wharf
opposite Phu Văn Lâu (laid over the map like the bridges) and the sampan
that drifts between the bridges (an ambient sprite in WorldScene).

    python art/boats/run.py refs
    python art/boats/run.py gen [name…]   # paid
    python art/boats/run.py fit [name…]

Keep DRAGON_BOX in step with the dragonBoat entry in scripts/hue/places/river.mjs."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PY = os.path.expanduser('~/.venvs/sprite-forge/bin/python')
ROUTE = os.path.expanduser('~/.claude/plugins/marketplaces/agent-sprite-forge/skills/generate2dmedia/scripts/route_media.py')
MAPS = os.path.join(ROOT, 'public', 'game', 'maps')
DRAGON_BOX = (664, 916, 768, 952)          # map px; the detail map is 2×
SAMPAN = (56, 24)                          # the sprite, drawn at 1× on screen

STYLE = """Style: crisp pixel art with a limited palette, clean dark outlines, soft light from the upper left, no blur, no noise, no writing, no letters. Paint ONLY the boat on one flat solid magenta (#FF00FF) background — no water, no river, no reflections, no ripples, no shadow on the water, no people, no border."""

BOATS = {
    'dragonBoat': ('1536x1024', """Repaint the reference as polished, detailed pixel art of a Huế dragon boat (thuyền rồng) on the Perfume River, for a cozy farming-RPG town map seen in gentle three-quarter view from the side, like the town's houses. Keep the reference's layout and proportions exactly: a long low hull pointing left, the golden dragon's head with an open mouth, curled whiskers and a red crest rising at the bow on the left, the coiled golden tail rising at the stern on the right, a covered pavilion amidships with a curved imperial yellow-tiled roof whose eave tips turn up, red lacquered posts, and a row of warm glowing paper lanterns hanging under its eaves. The hull is lacquered red with a gold band carved with scales and cloud patterns, dark red below the waterline.

""" + STYLE),
    'sampan': ('1536x1024', """Repaint the reference as polished, detailed pixel art of a small Vietnamese sampan (đò) on the Perfume River in Huế, for a cozy farming-RPG game, seen from the side. Keep the reference's layout: a slim wooden hull with both ends rising gently, pointing left, a curved woven-bamboo hood over its middle, a long wooden oar trailing at the stern on the right. Warm weathered brown wood with plank lines, the woven hood in straw tones.

""" + STYLE),
}

def sampan_code():
    # The canvas WorldScene used to draw (28×12), so the model keeps its shape.
    im = Image.new('RGB', (28, 12), (255, 0, 255))
    px = im.load()
    def rect(x, y, w, h, c):
        for i in range(x, x + w):
            for j in range(y, y + h): px[i, j] = c
    rect(2, 6, 24, 4, (0x8a, 0x5a, 0x3a)); rect(0, 5, 3, 2, (0x8a, 0x5a, 0x3a)); rect(25, 5, 3, 2, (0x8a, 0x5a, 0x3a))
    rect(3, 9, 22, 1, (0x5c, 0x3c, 0x28)); rect(9, 1, 11, 5, (0x9a, 0x76, 0x50))
    for x in range(9, 20, 2): rect(x, 1, 1, 5, (0x7a, 0x5a, 0x38))
    return im

def dragon_code():
    x0, y0, x1, y1 = DRAGON_BOX
    g = Image.open(os.path.join(MAPS, 'hue-detail-1-1-ground.png')).convert('RGBA')
    g.alpha_composite(Image.open(os.path.join(MAPS, 'hue-detail-1-1-over.png')).convert('RGBA'))
    a = np.asarray(g.crop(((x0 - 640) * 2, (y0 - 656) * 2, (x1 - 640) * 2, (y1 - 656) * 2)).convert('RGB')).astype(np.int32)
    r, gg, b = a[..., 0], a[..., 1], a[..., 2]
    water = (b > r + 30) & (b > gg - 10) | ((r > 200) & (gg > 200) & (b > 200))
    a[water] = (255, 0, 255)
    return Image.fromarray(a.astype(np.uint8))

def refs():
    for n, (size, prompt) in BOATS.items():
        cut = dragon_code() if n == 'dragonBoat' else sampan_code()
        W, H = map(int, size.split('x'))
        s = max(1, int(min(0.85 * W / cut.width, 0.85 * H / cut.height)))
        cut = cut.resize((cut.width * s, cut.height * s), Image.NEAREST)
        bg = Image.new('RGB', (W, H), (255, 0, 255))
        bg.paste(cut, ((W - cut.width) // 2, (H - cut.height) // 2))
        d = os.path.join(HERE, n); os.makedirs(d, exist_ok=True)
        bg.save(os.path.join(d, 'ref.png'))
        open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8').write(prompt)
        print(n, cut.size, s)

def take_dir(n):
    k = 1
    while os.path.exists(os.path.join(HERE, n, f'take{k}')): k += 1
    return os.path.join(HERE, n, f'take{k}')

def gen(n):
    out = take_dir(n)
    r = subprocess.run([PY, ROUTE, 'image', '--route', 'xai', '--prompt-file', os.path.join(HERE, n, 'prompt.txt'),
                        '--reference', os.path.join(HERE, n, 'ref.png'), '--size', BOATS[n][0], '--out-dir', out],
                       cwd=ROOT, capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [''])[-1]
    return n, os.path.basename(out), 'ok' if '"status":"ok"' in last else (last or r.stderr[-300:])

def latest(n, take=None):
    takes = sorted((d for d in os.listdir(os.path.join(HERE, n)) if d.startswith('take')), key=lambda d: int(d[4:]))
    t = os.path.join(HERE, n, take or takes[-1])
    return next(os.path.join(t, f) for f in os.listdir(t) if f.startswith('generated.'))

def fit(n, take=None):
    # Fit by the boat's own outline: the full width of the box, sitting on
    # its bottom edge (the waterline), so it floats where the old one did.
    W, H = ((DRAGON_BOX[2] - DRAGON_BOX[0]) * 2, (DRAGON_BOX[3] - DRAGON_BOX[1]) * 2) if n == 'dragonBoat' else SAMPAN
    a = np.asarray(Image.open(latest(n, take)).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)
    ys, xs = np.nonzero(~key)
    a, key = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], key[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h = max(1, round(W * a.shape[0] / a.shape[1]))
    if h > H: W2, h = round(H * a.shape[1] / a.shape[0]), H
    else: W2 = W
    p = np.dstack([a, np.where(key, 0, 255)]).astype(np.float32)
    p[..., :3] *= p[..., 3:4] / 255
    small = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBA').resize((W2, h), Image.BOX)).astype(np.float32)
    al = small[..., 3]
    rgb = np.clip(np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0), 0, 255)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rgb[(R - G > 45) & (B - G > 45) & (B > 90)] = (52, 30, 26)
    alpha = np.where(al > 140, 255, 0)
    out = np.zeros((H, W, 4), np.uint8)
    ox = (W - W2) // 2
    out[H - h:, ox:ox + W2] = np.dstack([rgb, alpha]).astype(np.uint8)
    dest = os.path.join(ROOT, 'scripts', 'hue', 'hd', 'drawn', 'dragonBoat.png') if n == 'dragonBoat' \
        else os.path.join(ROOT, 'public', 'game', 'props', 'sampan.png')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    Image.fromarray(out, 'RGBA').save(dest)
    print(n, W, H, '→', os.path.relpath(dest, ROOT))

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'refs': refs()
    else:
        names = args or list(BOATS)
        if cmd == 'gen':
            with ThreadPoolExecutor(4) as ex:
                for res in ex.map(gen, names): print(*res, flush=True)
        elif cmd == 'fit':
            for n in names:
                name, _, take = n.partition(':')
                fit(name, take or None)
