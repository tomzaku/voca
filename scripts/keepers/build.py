"""Build public/game/characters/keepers.png from the hand-drawn grids here.

    python scripts/keepers/build.py

One row per keeper (KEEPERS order — keeperLooks.ts indexes it), two 20×20
frames a row: standing, and breathing in (the upper body one pixel lower,
a row of the legs taken out). Feet centred at x=12 on the bottom edge, so
the game places them by origin (0.5, 1)."""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from pixel import load, draw

KEEPERS = ['vocabulary', 'speaking', 'listening', 'writing', 'you', 'collections']
CW, CH = 20, 20

def feet_centre(im):
    row = im.height - 1
    xs = [x for x in range(im.width) if im.getpixel((x, row))[3]]
    return (min(xs) + max(xs) + 1) / 2

def breath(im):
    # Take out a row of the lower legs, keep the feet, drop everything above by one.
    cut = im.height - 4
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    out.paste(im.crop((0, 0, im.width, cut)), (0, 1))
    out.paste(im.crop((0, cut + 1, im.width, im.height)), (0, cut + 1))
    return out

here = os.path.dirname(__file__)
sheet = Image.new('RGBA', (CW * 2, CH * len(KEEPERS)), (0, 0, 0, 0))
for r, k in enumerate(KEEPERS):
    im = draw(*load(os.path.join(here, f'{k}.txt')))
    assert im.width <= CW and im.height <= CH, (k, im.size)
    x = round(CW / 2 - feet_centre(im))
    x = max(0, min(CW - im.width, x))
    for f, frame in enumerate((im, breath(im))):
        sheet.alpha_composite(frame, (f * CW + x, r * CH + CH - im.height))
out = os.path.join(here, '..', '..', 'public', 'game', 'characters', 'keepers.png')
sheet.save(out, optimize=True)
print(os.path.normpath(out), sheet.size)
