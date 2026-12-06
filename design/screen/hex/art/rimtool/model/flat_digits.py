"""Flat preview of a font's digits on the drawer, for choosing the number's face fast (seconds, not Blender minutes).

    python flat_digits.py PLAIN_ROW.png OUT_DIR FONT.ttf [FONT.ttf ...]

PLAIN_ROW is digits.py's row rendered with 'plain' (ten bare drawers, same wood and light). Each digit is laid on its drawer in
cream, flat (as inlaid or painted: carving showed no visible difference, Martin 2026-11-18), the '0' filling 55% of the drawer's
height, every digit on one baseline and optically centred (half its outline box, half its weight). Writes OUT_DIR/<font>.webp,
the same layout as digits.py's rows, so the tool reads either. Prints each font's balance score (lower is more even).
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

plain, out_dir, fonts = sys.argv[1], sys.argv[2], sys.argv[3:]
base = Image.open(plain).convert('RGBA'); K = 2                       # the row is at twice the token's pixels
H, NOTCH, STEP, CX = 624.0, 438.8, 200.0, 270.0
hexH = H - NOTCH; yc = H - hexH / 2; top_px = NOTCH - 10              # the row's top edge in token px
CREAM = (234, 226, 205, 255)


def glyph(font, ch):
    im = Image.new('L', (900, 900), 0); ImageDraw.Draw(im).text((200, 100), ch, font=font, fill=255)
    a = np.asarray(im).astype(np.float32) / 255; ys, xs = np.where(a > .5); return a, ys, xs


for f in fonts:
    name = os.path.splitext(os.path.basename(f))[0]
    try:
        probe = ImageFont.truetype(f, 400)
    except Exception:
        continue
    _, ys0, _ = glyph(probe, '0'); size = 400 * (.55 * hexH * K) / (ys0.max() - ys0.min())
    font = ImageFont.truetype(f, int(round(size)))
    a0, ys0, _ = glyph(font, '0'); mid0 = (ys0.max() + ys0.min()) / 2
    row = base.copy(); scores = []
    for i in range(10):
        a, ys, xs = glyph(font, str(i))
        if not len(xs): break
        box_mid = (xs.max() + xs.min()) / 2; cx = (xs * a[ys, xs]).sum() / a[ys, xs].sum(); midx = .5 * box_mid + .5 * cx
        sub = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; m = sub[:, ::-1]; scores.append(1 - np.minimum(sub, m).sum() / max(np.maximum(sub, m).sum(), 1))
        dx = (CX + i * STEP - (CX - STEP / 2)) * K - midx; dy = (yc - top_px) * K - mid0
        layer = Image.new('RGBA', row.size, (0, 0, 0, 0)); mask = Image.fromarray((a * 255).astype(np.uint8))
        layer.paste(Image.new('RGBA', mask.size, CREAM), (int(round(dx)), int(round(dy))), mask)
        row.alpha_composite(layer)
    row.save(os.path.join(out_dir, name + '.webp'), quality=92)
    print(f'{np.mean(scores):.3f} {name}')
