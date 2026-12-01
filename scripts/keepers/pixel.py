"""Draw a keeper sprite from a character grid: fills only, the dark outer
outline is added by rule (any empty cell touching the figure on a side), so
every keeper gets the same line as the Sunnyside villagers.

    python scripts/keepers/pixel.py <grid.txt> <out.png>

grid.txt: a palette block (`X #rrggbb` per line), a blank line, then rows of
characters; '.' is empty, 'O' is the outline colour and may be drawn inside."""
import sys
from PIL import Image

def load(path):
    pal, rows, part = {}, [], 0
    for line in open(path, encoding='utf-8').read().splitlines():
        if part == 0:
            if not line.strip(): part = 1; continue
            k, v = line.split()
            pal[k] = tuple(int(v[i:i + 2], 16) for i in (1, 3, 5))
        elif line.strip() and not line.startswith('#'):
            rows.append(line.split()[-1] if ' ' in line.strip() else line.strip())
    return pal, rows

def draw(pal, rows):
    w = max(len(r) for r in rows) + 2
    h = len(rows) + 2
    grid = [['.'] * w for _ in range(h)]
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.':
                if ch not in pal: raise SystemExit(f'row {y}: unknown colour {ch!r}')
                grid[y + 1][x + 1] = ch
    out = [row[:] for row in grid]
    for y in range(h):
        for x in range(w):
            if grid[y][x] == '.' and any(0 <= y + dy < h and 0 <= x + dx < w and grid[y + dy][x + dx] != '.'
                                         for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))):
                out[y][x] = 'O'
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            if out[y][x] != '.': im.putpixel((x, y), pal[out[y][x]] + (255,))
    return im.crop(im.getbbox())

if __name__ == '__main__':
    pal, rows = load(sys.argv[1])
    draw(pal, rows).save(sys.argv[2])
