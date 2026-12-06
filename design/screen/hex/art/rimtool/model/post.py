"""Cut a token render (model/build.py) to the token's outline, for the page.

    python post.py RENDER.png OUT.webp

Keeps the frame and the soft shadow it throws into the window, tones the team colour down (SAT, DIM); drops the shadow it throws on the table outside the outline,
which would fall on the neighbouring tokens.
"""
import math, sys
import numpy as np
from PIL import Image, ImageDraw

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGBA'); w, h = im.size; k = w / 540
R = 312 * k; cx, cy = w / 2, h / 2
m = Image.new('L', (w * 4, h * 4), 0)
ImageDraw.Draw(m).polygon([((cx + R * math.cos(-math.pi / 2 + i * math.pi / 3)) * 4, (cy + R * math.sin(-math.pi / 2 + i * math.pi / 3)) * 4) for i in range(6)], fill=255)
m = np.asarray(m.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255
a = np.asarray(im).astype(np.float32)
a[..., 3] *= m
# the team colour toned down after the render, as Martin set it on the rim tool's Board tab (2026-11-19: strength 50, darkness 15):
# each pixel moved toward its own grey by SAT and darkened by DIM, the same sum the tool's sliders do
SAT, DIM = .5, .15
L = a[..., :3] @ np.array([.299, .587, .114], np.float32)
a[..., :3] = (L[..., None] + (a[..., :3] - L[..., None]) * SAT) * (1 - DIM)
Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(out, quality=92)
