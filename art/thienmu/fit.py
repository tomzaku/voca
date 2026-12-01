"""Key a Grok take's magenta backdrop and fit it to a map canvas.

    python fit.py <take> <W> <H> <out.png>

The building is cut out by the backdrop and scaled to the canvas's full
width — the map's walls and paths meet it at its sides — and no taller than
the canvas (the model doesn't hold the reference's size exactly, so the odd
one is squeezed a little), then stood on the bottom edge, where the map
expects its foot."""
import sys
import numpy as np
from PIL import Image

take, W, H, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
a = np.asarray(Image.open(take).convert('RGB')).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
key = (r > 150) & (b > 150) & (g < 110) & (np.abs(r - b) < 90)
img = Image.fromarray(np.dstack([a, np.where(key, 0, 255)]).astype(np.uint8), 'RGBA')
img = img.crop(img.getbbox())
w, h = W, min(H, round(img.height * W / img.width))
# Premultiplied box downscale, then a hard alpha cut so edges stay crisp.
p = np.asarray(img).astype(np.float32)
p[..., :3] *= p[..., 3:4] / 255
small = np.asarray(Image.fromarray(p.astype(np.uint8), 'RGBA').resize((w, h), Image.BOX)).astype(np.float32)
al = small[..., 3]
rgb = np.where(al[..., None] > 0, small[..., :3] * 255 / np.maximum(al[..., None], 1), 0)
rgb = np.clip(rgb, 0, 255)
# Edge pixels the backdrop bled into turn purple: make them the outline.
R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
bled = (R - G > 45) & (B - G > 45) & (B > 90)
rgb[bled] = (34, 26, 24)
res = Image.fromarray(np.dstack([rgb, np.where(al > 110, 255, 0)]).astype(np.uint8), 'RGBA')
canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
canvas.alpha_composite(res, ((W - w) // 2, H - h))
canvas.save(out)
print(out, (w, h))
