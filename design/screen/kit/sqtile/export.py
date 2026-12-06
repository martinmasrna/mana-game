"""The square board's tiles, from their paintings to the game's static/sq/.

    ../.venv/bin/python screen/kit/sqtile/export.py      (from design/)

src/sand_1.png, src/sand_2.png: two sheets of nine sand tiles painted by Codex to a template (../../square/octagon/paint,
its prompt in log_sand.txt): a square with 12% of its side cut off each corner, Martin's pick on the slider (2026-11-22).
Sixteen of the eighteen become the board's tiles. Each is cut to the exact outline, toned to the sand the hex board had on
Martin's screen, given its near side under it (the board lies back, so that side shows), and laid in a 4 by 4 sheet:
tile_n.webp. tile_a.webp and tile_b.webp are the same sixteen stained in each team's colour, so a tile keeps its own marks
when a creature lands on it ("They just get colored by your team when you land on them", Martin, 2026-11-22).
src/studs_*.png: the region's stone, grey and as each team's gem: stone_n.webp, stone_a.webp, stone_b.webp.
src/scorch_1.png: the grey stone burnt out, a scorched region's (the Scorch, 2026-11-24): stone_x.webp.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops, ImageFilter
import numpy as np

HERE = Path(__file__).parent
OUT = HERE / '../../../../animal_kingdom/web/static/sq'
S, CUT, LIP = 300, .12, 11          # a tile's face in px, the corner cut, the near side's height (5 px on the 144 px tile)
BG = np.array([31, 34, 40])
SAND = (185, 139, 101)              # the hex board's empty tile on Martin's screen (measured 2026-11-22)
TEAM = {'a': (58, 78, 108), 'b': (99, 54, 46)}   # a held tile: near the tone of the hex token's window, a step lighter


def octagon(size, inset=0.0, ss=4):
    """The tile's outline as an antialiased mask."""
    n = size * ss; c = CUT * n; i = inset * ss
    m = Image.new('L', (n, n), 0)
    ImageDraw.Draw(m).polygon([(c + i * .4, i), (n - c - i * .4, i), (n - i, c + i * .4), (n - i, n - c - i * .4),
                               (n - c - i * .4, n - i), (c + i * .4, n - i), (i, n - c - i * .4), (i, c + i * .4)], fill=255)
    return m.resize((size, size), Image.LANCZOS)


def tiles(sheet):
    """The nine painted tiles of a sheet, each fitted to S by S."""
    im = Image.open(sheet).convert('RGB'); a = np.asarray(im).astype(int); cell = im.width / 3
    for r in range(3):
        for q in range(3):
            x0, y0 = round(q * cell), round(r * cell); sub = a[y0:round(y0 + cell), x0:round(x0 + cell)]
            fg = np.abs(sub - BG).sum(axis=2) > 90
            ys, xs = np.where(fg); box = (x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1)
            yield im.crop(box).resize((S, S), Image.LANCZOS)


def toned(tile, target, gain=1.0):
    """The painting's light and dark carried onto a colour: its mean becomes `target`, its variation kept (times `gain`)."""
    a = np.asarray(tile).astype(float); y = a @ [.299, .587, .114]; k = (y / y.mean()) ** gain
    return Image.fromarray(np.clip(k[..., None] * np.array(target), 0, 255).astype('uint8'))


def recoloured(tile, target):
    """The painting itself, its mean colour moved to `target`: the sand keeps its own hues."""
    a = np.asarray(tile).astype(float); m = a.reshape(-1, 3).mean(axis=0)
    return Image.fromarray(np.clip(a * (np.array(target) / m), 0, 255).astype('uint8'))


def piece(face):
    """A tile with its near side: the face's lower edge drawn down LIP px, darkened, the face over it."""
    mask = octagon(S, inset=2.5)
    top = face.convert('RGBA'); top.putalpha(mask)
    side = Image.eval(face, lambda v: int(v * .5)).convert('RGBA'); side.putalpha(mask)
    out = Image.new('RGBA', (S, S + LIP))
    for dy in range(LIP, 0, -1): out.alpha_composite(side, (0, dy))
    out.alpha_composite(top)
    return out


def sheet(faces, name):
    im = Image.new('RGBA', (4 * S, 4 * (S + LIP)))
    for i, f in enumerate(faces): im.alpha_composite(piece(f), (i % 4 * S, i // 4 * (S + LIP)))
    im.save(OUT / name, quality=90, method=6); print(name, im.size)


def studs(src, names=('stone_n', 'stone_a', 'stone_b'), gap=90):
    """The studs of a sheet side by side (grey, blue, red), each cut square to 96 px. `gap`: how far from the slate a
    pixel must be to be the stud (a dark stud needs less)."""
    im = Image.open(src).convert('RGB'); a = np.asarray(im).astype(int); w = im.width // len(names)
    for i, name in enumerate(names):
        sub = a[:, i * w:(i + 1) * w]; fg = np.abs(sub - BG).sum(axis=2) > gap
        fg = np.asarray(Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.MinFilter(9))) > 0   # the glow's fringe is not the stud
        ys, xs = np.where(fg); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        side = max(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2 + i * w, (y0 + y1) / 2
        t = im.crop((round(cx - side / 2), round(cy - side / 2), round(cx + side / 2), round(cy + side / 2))).resize((96, 96), Image.LANCZOS).convert('RGBA')
        m = Image.new('L', (96 * 4, 96 * 4), 0); ImageDraw.Draw(m).rounded_rectangle([6, 6, 96 * 4 - 7, 96 * 4 - 7], radius=34, fill=255)
        t.putalpha(m.resize((96, 96), Image.LANCZOS)); t.save(OUT / f'{name}.webp', quality=92, method=6); print(name)


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    faces = [*tiles(HERE / 'src/sand_1.png'), *tiles(HERE / 'src/sand_2.png')][:16]
    sheet([recoloured(f, SAND) for f in faces], 'tile_n.webp')
    for t, rgb in TEAM.items(): sheet([toned(f, rgb, 1.5) for f in faces], f'tile_{t}.webp')
    st = sorted((HERE / 'src').glob('studs_*.png'))
    if st: studs(st[0])
    if (HERE / 'src/scorch_1.png').exists(): studs(HERE / 'src/scorch_1.png', ('stone_x',), gap=40)
