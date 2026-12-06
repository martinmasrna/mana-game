"""Export the hex token's pieces into the game's client (animal_kingdom/web/static/hex/).

The token is the rim tool's (screen/hex/art/rimtool/rim.src.html, `token`), settled there on 2026-11-18/19: the rendered
wooden frame per team (src/frame_m_{a,b}.webp, Martin's toned team colours), the rim's wood showing through the window
darkened 10% (src/wood_grain_{a,b}.webp), a fine seam on the outline. Those three are flattened here into one base per
team; the client lays the figure and the numeral over it (static/token.js). Also: the den tip (the same frame over a dark
hollow), the empty crossroad (src/hex_slot.webp turned pointy), Armor's shell (kit2/kwl_hexb turned pointy), the
stand-in figures (screen/hex/standin/fig/, one per collectible card) with their sizes, and the numerals 0-20, as files
and as their strokes in nums.js (the square board's card draws them inline, its own weight and outline on the stroke).

    ../.venv/bin/python screen/kit/hextoken/export.py      (from design/)
"""
import json, math, re, shutil
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
DESIGN = HERE.parents[2]
GAME = DESIGN.parent / "animal_kingdom" / "web" / "static"
OUT = GAME / "hex"
W, H, R = 540, 624, 312            # token space (rim tool GEO), pointy hexagon of circumradius 312
SS = 2                              # drawn at 2x, saved at 1x


def hex_pts(r, cx=W / 2, cy=H / 2, k=1):
    return [((cx + r * math.cos(-math.pi / 2 + i * math.pi / 3)) * k, (cy + r * math.sin(-math.pi / 2 + i * math.pi / 3)) * k) for i in range(6)]


def hex_mask(k=SS):
    m = Image.new("L", (W * k, H * k), 0)
    ImageDraw.Draw(m).polygon(hex_pts(R, k=k), fill=255)
    return m


def base(team, dark):
    """The rim's wood clipped to the hexagon and darkened (the window shows it; the frame covers the rest), the frame on top,
    a fine dark seam where two tokens meet. Seed 3, as the rim tool's large token: the wood drawn 760 px square at (-91, -63)."""
    k = SS
    wood = Image.open(HERE / "src" / f"wood_grain_{team}.webp").convert("RGB").resize((760 * k, 760 * k), Image.LANCZOS)
    layer = Image.new("RGB", (W * k, H * k))
    layer.paste(wood, (-91 * k, -63 * k))
    layer = Image.eval(layer, lambda v: int(v * (1 - dark)))
    out = Image.new("RGBA", (W * k, H * k), (0, 0, 0, 0))
    out.paste(layer, (0, 0), hex_mask())
    frame = Image.open(HERE / "src" / f"frame_m_{team}.webp").convert("RGBA").resize((W * k, H * k), Image.LANCZOS)
    out.alpha_composite(frame)
    seam = Image.new("RGBA", out.size, (0, 0, 0, 0))
    p = hex_pts(R - .75, k=k)
    ImageDraw.Draw(seam).line(p + [p[0]], fill=(0, 0, 0, 77), width=round(1.5 * k), joint="curve")
    out.alpha_composite(seam)
    return out.resize((W, H), Image.LANCZOS)


def turned(src):
    """A flat-top painted hexagon turned pointy and stretched over the token's outline."""
    im = Image.open(src).convert("RGBA").rotate(90, expand=True)
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox())
    return im.resize((W, H), Image.LANCZOS)


def drawer_free(im):
    """Armor's shell with the drawer left open, so the number stays on its own wood (the rim tool's drawer: the even
    hexagon at the bottom point, rim 80)."""
    ap = W / 2 - 80; r = ap / math.cos(math.pi / 6); t = math.tan(math.pi / 6); cx, cy = W / 2, H / 2
    n = max(40, 2 * (H - cy - 2 * ap / math.sqrt(3)) / 1.845); num_y = H - .96 * n; notch = num_y - .885 * n
    low = cy + r / 2; dx = (ap * t + low - notch) / (2 * t); vy = notch + dx * t; y_at = lambda x: H - abs(x - cx) * t
    m = Image.new("L", im.size, 255)
    ImageDraw.Draw(m).polygon([(cx, notch), (cx + dx, vy), (cx + dx, y_at(cx + dx)), (cx, H + 4), (cx - dx, y_at(cx - dx)), (cx - dx, vy)], fill=0)
    im.putalpha(Image.fromarray(np.minimum(np.array(im.getchannel("A")), np.array(m))))
    return im


def write_nums():
    """Each numeral's strokes, [path, stroke width] in its own viewBox (-1 -.6 2 1.2), for static/mana.js to draw inline."""
    nums = {}
    for n in range(21):
        svg = (DESIGN / "screen" / "hex" / "art" / "numerals" / f"{n}.svg").read_text()
        nums[n] = [[d, float(w)] for d, w in re.findall(r'<path d="([^"]+)" stroke-width="([^"]+)"', svg)]
    (OUT / "nums.js").write_text("// Martin's numerals 0-20 as strokes, [path, stroke width] in the viewBox -1 -.6 2 1.2 (num/N.svg; design sandbox\n"
                                 "// screen/kit/hextoken/export.py writes this file).\n"
                                 "export const NUMS = " + json.dumps(nums, separators=(",", ":")) + ";\n")


def main():
    (OUT / "fig").mkdir(parents=True, exist_ok=True); (OUT / "num").mkdir(exist_ok=True)
    kit = GAME / "kit2"
    for t in "ab":
        base(t, .10).save(OUT / f"token_{t}.webp", quality=88, method=6)
        base(t, .62).save(OUT / f"den_{t}.webp", quality=88, method=6)
        drawer_free(turned(kit / f"kwl_hexb_{t}.webp")).save(OUT / f"armor_{t}.webp", quality=86, method=6)
    turned(HERE / "src" / "hex_slot.webp").save(OUT / "slot.webp", quality=86, method=6)
    sizes = {}
    for f in sorted((DESIGN / "screen" / "hex" / "standin" / "fig").glob("*.png")):
        im = Image.open(f).convert("RGBA")
        if im.width > 400: im = im.resize((400, round(im.height * 400 / im.width)), Image.LANCZOS)
        im.save(OUT / "fig" / f"{f.stem}.webp", quality=84, method=6)
        sizes[f.stem] = [im.width, im.height]
    (OUT / "figs.js").write_text("// The stand-in figure of each collectible card on the hex token, its width and height in px (design sandbox\n"
                                 "// screen/kit/hextoken/export.py writes this file). A card missing here falls back to its painting's crop.\n"
                                 "export const FIGS = " + json.dumps(sizes, separators=(",", ":")) + ";\n")
    for n in range(21):
        shutil.copy(DESIGN / "screen" / "hex" / "art" / "numerals" / f"{n}.svg", OUT / "num" / f"{n}.svg")
    write_nums()
    print(len(sizes), "figures;", OUT)


if __name__ == "__main__":
    main()
