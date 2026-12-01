"""Grok repaints the two plank crossings over the Đông Ba canal — at the
east gate, and the north park's footbridge by the river — seen from above;
the map lays each picture back over the canal like the river's bridges.

    python art/canalBridges/run.py refs
    python art/canalBridges/run.py gen [name…]   # paid
    python art/canalBridges/run.py fit [name[:takeN]…]

Keep BRIDGES in step with the painted entries in scripts/hue/places/river.mjs
and parks.mjs."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PY = os.path.expanduser('~/.venvs/sprite-forge/bin/python')
ROUTE = os.path.expanduser('~/.claude/plugins/marketplaces/agent-sprite-forge/skills/generate2dmedia/scripts/route_media.py')
D = 32   # detail px per tile

# name: (picture box, the deck inside it — both in tiles (x0, y0, x1, y1) — what it is)
BRIDGES = {
    'dongBaGate': ((80, 35.5, 85, 38.5), (80, 36, 85, 38),
        'the old stone bridge over the Đông Ba canal outside the Citadel\'s east gate: a deck of worn grey-ochre stone slabs in courses, a low carved stone balustrade along both sides with square posts, a small stone lantern post at each of the four corners'),
    'parkFoot': ((80, 53, 84, 55.25), (80, 53.5, 84, 54.75),
        'a small wooden footbridge in a riverside park: warm timber planks laid across, slim railings of red-lacquered wood with round posts along both sides'),
}

PROMPT = """Repaint the reference as polished, detailed pixel art of one small bridge over a narrow canal in Huế, Vietnam, for a cozy top-down farming-RPG town map: {what}.

TOP-DOWN VIEW, straight from above like the rest of the game map — the bridge runs horizontally from the left edge to the right edge of the picture. Keep the reference's layout: the deck the same width and in the same place, filling the picture from its left edge to its right edge, the railings along its top and bottom sides. Add detail and soft shadows, do not redesign or move anything.

Style: crisp pixel art with a limited palette, clean edges, soft light from the upper left, no blur, no noise, no writing. Paint ONLY the bridge: everything the reference shows as magenta stays one flat solid magenta (#FF00FF). No water, no canal, no grass, no people, no border."""

def refs():
    big = Image.open(os.path.join(sys.argv[2])).convert('RGB') if len(sys.argv) > 2 else None
    for n, (box, dk, what) in BRIDGES.items():
        bw, bh = round((box[2] - box[0]) * D), round((box[3] - box[1]) * D)
        cut = Image.new('RGB', (bw, bh), (255, 0, 255))
        deck = big.crop(tuple(round(v * D) for v in dk))
        cut.paste(deck, (round((dk[0] - box[0]) * D), round((dk[1] - box[1]) * D)))
        W, H = 1536, 1024
        s = max(1, int(min(0.85 * W / bw, 0.85 * H / bh)))
        cut = cut.resize((bw * s, bh * s), Image.NEAREST)
        bg = Image.new('RGB', (W, H), (255, 0, 255))
        ox, oy = (W - cut.width) // 2, (H - cut.height) // 2
        bg.paste(cut, (ox, oy))
        d = os.path.join(HERE, n); os.makedirs(d, exist_ok=True)
        bg.save(os.path.join(d, 'ref.png'))
        open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8').write(PROMPT.format(what=what))
        open(os.path.join(d, 'box.txt'), 'w').write(f'{ox} {oy} {cut.width} {cut.height} {bw} {bh}')
        print(n, bw, bh, s)

def take_dir(n, k):
    return os.path.join(HERE, n, f'take{k}')

def gen(job):
    n, k = job
    out = take_dir(n, k)
    r = subprocess.run([PY, ROUTE, 'image', '--route', 'xai', '--prompt-file', os.path.join(HERE, n, 'prompt.txt'),
                        '--reference', os.path.join(HERE, n, 'ref.png'), '--size', '1536x1024', '--out-dir', out],
                       cwd=ROOT, capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [''])[-1]
    return n, k, 'ok' if '"status":"ok"' in last else (last or r.stderr[-300:])

def takes(n):
    return sorted((d for d in os.listdir(os.path.join(HERE, n)) if d.startswith('take')), key=lambda d: int(d[4:]))

def fit(n, take=None):
    # Back by the reference's own box: the deck must meet the banks exactly.
    t = os.path.join(HERE, n, take or takes(n)[-1])
    im = Image.open(next(os.path.join(t, f) for f in os.listdir(t) if f.startswith('generated.'))).convert('RGB')
    bx, by, cw, ch, w, h = map(int, open(os.path.join(HERE, n, 'box.txt')).read().split())
    sx, sy = im.width / 1536, im.height / 1024
    im = im.crop((round(bx * sx), round(by * sy), round((bx + cw) * sx), round((by + ch) * sy)))
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)
    p = np.dstack([a, np.where(key, 0, 255)]).astype(np.float32)
    p[..., :3] *= p[..., 3:4] / 255
    small = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)).astype(np.float32)
    al = small[..., 3]
    rgb = np.clip(np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0), 0, 255)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rgb[(R - G > 45) & (B - G > 45) & (B > 90)] = (60, 44, 36)
    alpha = al > 140
    from scipy import ndimage
    lab, k = ndimage.label(alpha)
    sizes = ndimage.sum(alpha, lab, range(1, k + 1))
    alpha &= np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 30])
    out = os.path.join(ROOT, 'scripts', 'hue', 'hd', 'drawn', f'bridge-{n}.png')
    Image.fromarray(np.dstack([rgb, np.where(alpha, 255, 0)]).astype(np.uint8), 'RGBA').save(out)
    print(n, take or takes(n)[-1], w, h)

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'refs': refs()
    elif cmd == 'gen':
        names = args or list(BRIDGES)
        jobs = [(n, len(takes(n)) + 1 + i) if os.path.isdir(os.path.join(HERE, n)) else (n, 1 + i) for n in names for i in range(2)]
        with ThreadPoolExecutor(4) as ex:
            for res in ex.map(gen, jobs): print(*res, flush=True)
    elif cmd == 'fit':
        for a in args or list(BRIDGES):
            n, _, t = a.partition(':')
            fit(n, t or None)
