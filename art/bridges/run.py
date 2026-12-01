"""Grok repaints the river's four bridges, seen from above, over a cut-out of
each from the detail map; the map lays the picture back over the river.

    python art/bridges/run.py refs <full-detail-map.png>
    python art/bridges/run.py gen [name…]   # paid
    python art/bridges/run.py fit [name…]   # → scripts/hue/hd/drawn/bridge-<name>.png

Keep BRIDGES in step with the painted bridge entries in scripts/hue/places/river.mjs."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PY = os.path.expanduser('~/.venvs/sprite-forge/bin/python')
ROUTE = os.path.expanduser('~/.claude/plugins/marketplaces/agent-sprite-forge/skills/generate2dmedia/scripts/route_media.py')
D = 32                      # detail px per tile
Y0, Y1 = 843 / 16, 1045 / 16  # road to road: floor(BRIDGE_Y0), ceil(BRIDGE_Y1) in map px

# name: (x0 tile, x1 tile, what it is)
BRIDGES = {
    'nguyenHoang': (14.5, 23.5, 'Cầu Nguyễn Hoàng, Huế\'s new crossing by Kim Long: a wide modern road deck with a central median and lane markings, and one great golden-yellow steel arch that leans out over the water to the west, hung with white cables back to the deck'),
    'daVien': (31.5, 35.5, 'Cầu Dã Viên: a long plain concrete road bridge with low parapets, expansion joints and street lamps along both sides'),
    'phuXuan': (65.5, 69.5, 'Cầu Phú Xuân: a plain concrete road bridge on square piers, grey parapets and a steady line of street lamps along both sides'),
    'truongTien': (73.5, 79.5, 'Cầu Trường Tiền, Huế\'s famous 1899 steel bridge: six great silver-white riveted truss arches in a row along both sides, a stone pier where two meet, a narrow steel roadway with a dashed white line between pale pedestrian walkways with railings'),
}

PROMPT = """Repaint the reference as polished, detailed pixel art of one bridge over the Perfume River in Huế, Vietnam, for a cozy top-down farming-RPG town map: {what}.

TOP-DOWN VIEW, straight from above like the rest of the game map — the bridge runs vertically from the top edge to the bottom edge of the picture. Keep the reference's exact layout: the deck the same width and in the same place, the lanes and lines, railings, lamps and side structures where the reference has them. Refine and add detail (paving texture, rivets, railings, lamp posts, shadows on the deck), do not redesign or move anything.

Style: crisp pixel art with a limited palette, clean edges, soft light from the upper left, no blur, no noise, no writing. Paint ONLY the bridge: everything the reference shows as magenta — the water, the banks, the grass — stays one flat solid magenta (#FF00FF). No water, no river, no boats, no people, no cars, no border."""

def refs(full):
    big = Image.open(full).convert('RGB')
    for n, (x0, x1, what) in BRIDGES.items():
        box = (round(x0 * D), round(Y0 * D), round(x1 * D), round(Y1 * D))
        a = np.asarray(big.crop(box)).astype(np.int32)
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        water = (b > r + 30) & (b > g)
        grass = (g > r + 15) & (g > b + 10)
        sand = (r > 180) & (g > 165) & (b > 120) & (r - b > 35) & (r - b < 80)
        wood = (r > g + 20) & (g > b + 10) & (r < 170) & (r > 70)
        a[water | grass | sand | wood] = (255, 0, 255)
        cut = Image.fromarray(a.astype(np.uint8))
        W, H = 1024, 1536
        s = max(1, int(min(0.85 * W / cut.width, 0.85 * H / cut.height)))
        cut = cut.resize((cut.width * s, cut.height * s), Image.NEAREST)
        bg = Image.new('RGB', (W, H), (255, 0, 255))
        bg.paste(cut, ((W - cut.width) // 2, (H - cut.height) // 2))
        d = os.path.join(HERE, n); os.makedirs(d, exist_ok=True)
        bg.save(os.path.join(d, 'ref.png'))
        open(os.path.join(d, 'prompt.txt'), 'w', encoding='utf-8').write(PROMPT.format(what=what))
        json.dump({'w': box[2] - box[0], 'h': box[3] - box[1], 'box': [(W - cut.width) // 2, (H - cut.height) // 2, cut.width, cut.height]}, open(os.path.join(d, 'meta.json'), 'w'))
        print(n, box, s)

def take_dir(n):
    k = 1
    while os.path.exists(os.path.join(HERE, n, f'take{k}')): k += 1
    return os.path.join(HERE, n, f'take{k}')

def gen(n):
    out = take_dir(n)
    r = subprocess.run([PY, ROUTE, 'image', '--route', 'xai', '--prompt-file', os.path.join(HERE, n, 'prompt.txt'),
                        '--reference', os.path.join(HERE, n, 'ref.png'), '--size', '1024x1536', '--out-dir', out],
                       cwd=ROOT, capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [''])[-1]
    return n, os.path.basename(out), 'ok' if '"status":"ok"' in last else (last or r.stderr[-300:])

def latest(n):
    takes = sorted((d for d in os.listdir(os.path.join(HERE, n)) if d.startswith('take')), key=lambda d: int(d[4:]))
    t = os.path.join(HERE, n, takes[-1])
    return next(os.path.join(t, f) for f in os.listdir(t) if f.startswith('generated.'))

def fit(n):
    # The picture maps back by the reference's own box (the bridge must land
    # exactly where the roads meet it), not by what the model drew.
    meta = json.load(open(os.path.join(HERE, n, 'meta.json')))
    im = Image.open(latest(n)).convert('RGB')
    sx, sy = im.width / 1024, im.height / 1536
    bx, by, bw, bh = meta['box']
    im = im.crop((round(bx * sx), round(by * sy), round((bx + bw) * sx), round((by + bh) * sy)))
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)
    p = np.dstack([a, np.where(key, 0, 255)]).astype(np.float32)
    p[..., :3] *= p[..., 3:4] / 255
    small = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBA').resize((meta['w'], meta['h']), Image.BOX)).astype(np.float32)
    al = small[..., 3]
    rgb = np.clip(np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0), 0, 255)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rgb[(R - G > 45) & (B - G > 45) & (B > 90)] = (60, 60, 66)
    alpha = al > 140
    # The reference's water sparkles came through as specks: keep only the
    # bridge — pieces of any size.
    from scipy import ndimage
    lab, k = ndimage.label(alpha)
    sizes = ndimage.sum(alpha, lab, range(1, k + 1))
    alpha &= np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 60])
    out = os.path.join(ROOT, 'scripts', 'hue', 'hd', 'drawn', f'bridge-{n}.png')
    Image.fromarray(np.dstack([rgb, np.where(alpha, 255, 0)]).astype(np.uint8), 'RGBA').save(out)
    print(n, meta['w'], meta['h'])

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'refs': refs(args[0])
    else:
        names = args or list(BRIDGES)
        if cmd == 'gen':
            with ThreadPoolExecutor(4) as ex:
                for res in ex.map(gen, names): print(*res, flush=True)
        elif cmd == 'fit':
            for n in names: fit(n)
