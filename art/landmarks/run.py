"""Have Grok repaint the map's landmarks over their code art.

    python art/landmarks/run.py refs <code-art-dir>     # refs + prompts
    python art/landmarks/run.py gen  <kind> [...]       # one take each (paid)
    python art/landmarks/run.py fit  <kind> [...]       # → scripts/hue/hd/drawn/

Each building's description is its doc comment in scripts/hue/hd/*.mjs."""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
HD = os.path.join(ROOT, 'scripts', 'hue', 'hd')
PY = os.path.expanduser('~/.venvs/sprite-forge/bin/python')
ROUTE = os.path.expanduser('~/.claude/plugins/marketplaces/agent-sprite-forge/skills/generate2dmedia/scripts/route_media.py')

def docs():
    out = {}
    for f in ('landmarks.mjs', 'imperial.mjs', 'tombs.mjs'):
        src = open(os.path.join(HD, f), encoding='utf-8').read()
        for m in re.finditer(r'/\*\*((?:(?!\*/).)*)\*/\s*export (?:function|const) (\w+)', src, re.S):
            text = re.sub(r'\s*\n\s*\*\s?', ' ', m.group(1)).strip(' *')
            out[m.group(2)] = text
    # The tombs' stele pavilions share one drawing function.
    pav = 'A stele pavilion at a Nguyễn emperor\'s tomb: stone walls, its front open on the great carved stone stele inside, a tiled roof'
    out.setdefault('biDinh', pav + ', weathered dark stone and a dark tiled roof.')
    out.setdefault('biDinhMinhMang', pav + ' of yellow glazed tiles, at Minh Mạng\'s tomb.')
    out.setdefault('biDinhKhaiDinh', pav + ', two tiers with cut corners, in grey concrete with a slate roof, at Khải Định\'s tomb.')
    return out

PROMPT = """Repaint the reference image as polished, detailed pixel art of this building in Huế, Vietnam, for a cozy top-down farming-RPG town map: {doc}

Keep the reference's exact silhouette, proportions, size and position on the canvas, seen from the front at the same slight top-down angle, with the same colours, roofs, doors, windows and parts in the same places — refine and detail them, do not redesign. Real Huế architecture: Nguyễn-dynasty curved tiled roofs with upturned corners and ridge ornaments where the reference has them; French colonial stucco where it has that.

Style: crisp pixel art with a limited palette, clean dark 1-pixel outline, soft light from the upper left, readable small details, no blur, no anti-aliased gradients, no noise. No writing, letters, signs with text, numbers or symbols anywhere. Background: one flat solid magenta (#FF00FF) everywhere outside the building — no ground, no grass, no sky, no shadow on the ground, no people, no border."""

def size_for(w, h):
    r = w / h
    return (1536, 1024) if r > 1.25 else (1024, 1536) if r < 0.8 else (1024, 1024)

def refs(code_dir, kinds):
    d = docs()
    for k in kinds:
        im = Image.open(os.path.join(code_dir, f'{k}.png')).convert('RGBA')
        W, H = size_for(im.width, im.height)
        s = max(1, int(min(0.8 * W / im.width, 0.8 * H / im.height)))
        big = im.resize((im.width * s, im.height * s), Image.NEAREST)
        bg = Image.new('RGBA', (W, H), (255, 0, 255, 255))
        bg.alpha_composite(big, ((W - big.width) // 2, (H - big.height) // 2))
        os.makedirs(os.path.join(HERE, k), exist_ok=True)
        bg.convert('RGB').save(os.path.join(HERE, k, 'ref.png'))
        open(os.path.join(HERE, k, 'prompt.txt'), 'w', encoding='utf-8').write(PROMPT.format(doc=d.get(k, k)))
        json.dump({'w': im.width, 'h': im.height, 'size': f'{W}x{H}'}, open(os.path.join(HERE, k, 'meta.json'), 'w'))
        print(k, im.size, f'{W}x{H}', 'doc' if k in d else 'NO DOC')

def take_dir(k):
    n = 1
    while os.path.exists(os.path.join(HERE, k, f'take{n}')): n += 1
    return os.path.join(HERE, k, f'take{n}')

def gen(k):
    meta = json.load(open(os.path.join(HERE, k, 'meta.json')))
    out = take_dir(k)
    r = subprocess.run([PY, ROUTE, 'image', '--route', 'xai', '--prompt-file', os.path.join(HERE, k, 'prompt.txt'),
                        '--reference', os.path.join(HERE, k, 'ref.png'), '--size', meta['size'], '--out-dir', out],
                       cwd=ROOT, capture_output=True, text=True)
    last = (r.stdout.strip().splitlines() or [''])[-1]
    return k, os.path.basename(out), ('ok' if '"status":"ok"' in last else (last or r.stderr[-300:]))

def latest(k):
    takes = sorted((d for d in os.listdir(os.path.join(HERE, k)) if d.startswith('take')), key=lambda d: int(d[4:]))
    t = os.path.join(HERE, k, takes[-1])
    return next(os.path.join(t, f) for f in os.listdir(t) if f.startswith('generated.'))

def fit(k):
    meta = json.load(open(os.path.join(HERE, k, 'meta.json')))
    out = os.path.join(HD, 'drawn', f'{k}.png')
    subprocess.run([PY, os.path.join(ROOT, 'art', 'thienmu', 'fit.py'), latest(k), str(meta['w']), str(meta['h']), out], check=True)

if __name__ == '__main__':
    cmd, args = sys.argv[1], sys.argv[2:]
    if cmd == 'refs': refs(args[0], args[1:])
    elif cmd == 'gen':
        with ThreadPoolExecutor(6) as ex:
            for res in ex.map(gen, args): print(*res, flush=True)
    elif cmd == 'fit':
        for k in args: fit(k)
