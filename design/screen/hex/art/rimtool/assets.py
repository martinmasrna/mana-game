"""The rim tool's layers: today's frame measured (rim thickness, the plate's line and notch, the number's place and height, in
the token's 540 x 624 pixels), the animals painted alone cut out (Round 0's figures and the cast round's redraw of them), and the
board's chalk digits 0-9, each its own image so the page composes them live.
    game/.venv/bin/python design/screen/hex/art/rimtool/assets.py OUT GROUND_TEXTURE
Writes OUT/geo.json, OUT/fig/<name>.webp, OUT/digit/<n>.webp.
"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image
HERE = Path(__file__).resolve().parent; OUT = Path(sys.argv[1])
for d in ('fig', 'digit'): (OUT / d).mkdir(parents=True, exist_ok=True)
sys.argv = [sys.argv[0], str(OUT), str(OUT), str(HERE.parent / 'what-it-is' / 'built' / 'board' / 'head'), sys.argv[2]]
sys.path.insert(0, str(HERE.parent / 'what-it-is'))
import board as B
K, W, H, S = B.K, B.W, B.H, B.S
win = B.WIN > .5; cx, cy = W / 2, H / 2
row = win[round(cy)]; xs = np.where(row)[0]; side = xs.min()                         # window's left edge at the centre's height
apothem = W / 2; thick = (side - 0) * math.cos(math.radians(30)) if False else side    # horizontal inset at mid height = perpendicular rim width
col = win[:, round(cx)]; ys = np.where(col)[0]; top, notch = ys.min(), ys.max()       # the window's top and the notch's peak (centre column)
edge_col = win[:, round(cx - W * .3)]; plate = np.where(edge_col)[0].max()          # the plate's straight line, away from the notch
geo = {'W': W, 'H': H, 'R': S, 'rim': float(side), 'plateY': float(plate), 'notchY': float(notch), 'numY': float(cy + .655 * S), 'numH': float(.36 * S)}
(OUT / 'geo.json').write_text(json.dumps(geo)); print(geo)
FIG = HERE.parents[1] / 'figure'; CAST = HERE.parent / 'cast'
for name, p in [('beaver', FIG / 'beaver_paint.png'), ('elephant', FIG / 'elephant_paint.png'), ('orca', FIG / 'orca_paint.png'), ('cheetah', FIG / 'cheetah_toy.png'),
                ('lion', CAST / 'r0_lion.png'), ('raccoon', CAST / 'r0_raccoon.png'), ('hare', CAST / 'r0_hare.png')]:
    a = B.keyed(p); ys_, xs_ = np.where(a[..., 3] > .02); a = a[ys_.min():ys_.max() + 1, xs_.min():xs_.max() + 1]
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT / 'fig' / f'{name}.webp', quality=92)
for n in range(10):
    d = K.chalk_number(n, 300)
    Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT / 'digit' / f'{n}.webp', quality=92)
# the rim's stone (stone_2.png, painted by Codex to the frame's own stone), in each team's measured colour
fr = B.Q.fitted('tri'); st = B.keyed(HERE / 'stone_2.png') if False else np.dstack([np.asarray(Image.open(HERE / 'stone_2.png').convert('RGB')).astype(np.float32) / 255, np.ones((1024, 1024), np.float32)])
for t in 'ab':
    s = K.to_team(st, K.medians(K.to_team(fr, K.REF[t])))
    Image.fromarray((np.clip(s, 0, 1) * 255).astype(np.uint8), 'RGBA').convert('RGB').save(OUT / f'stone_{t}.webp', quality=90)
# rim materials: Codex's two sheets of four swatches (mat/stone_sheet.png, mat/wood_sheet.png), each quarter cut inside its gutters,
# brought to the same scale as the stone above and put in each team's colour; 'today' is stone_2 above
MATS = [('today', "Today's stone")]
(OUT / 'mat').mkdir(exist_ok=True)
for sheet, kind, names in [('stone_sheet', 'Stone', ['smooth', 'worn', 'pitted', 'cracked']), ('wood_sheet', 'Wood', ['sanded', 'weathered', 'split', 'driftwood'])]:
    f = HERE / 'mat' / f'{sheet}.png'
    if not f.exists(): continue
    im = Image.open(f).convert('RGB'); w, h = im.size; m = round(w * .03)
    for i, n in enumerate(names):
        x0, y0 = (i % 2) * w // 2, (i // 2) * h // 2
        q = im.crop((x0 + m, y0 + m, x0 + w // 2 - m, y0 + h // 2 - m)).resize((1024, 1024), Image.LANCZOS)
        a_ = np.dstack([np.asarray(q).astype(np.float32) / 255, np.ones((1024, 1024), np.float32)])
        for t in 'ab':
            r = K.to_team(a_, K.medians(K.to_team(fr, K.REF[t])))
            Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8), 'RGBA').convert('RGB').save(OUT / 'mat' / f'{kind.lower()}_{n}_{t}.webp', quality=90)
        MATS.append((f'{kind.lower()}_{n}', f'{kind} · {n}'))
# painted edges (edge/edge_sheet.png, Codex, in today's stone): the outer lip (top strip, ragged edge up) and the inner drop into the
# window (bottom strip, dark edge down), each cut as a band 96 sheet px deep that fades into the flat stone, keyed off magenta, per team
es = HERE / 'edge' / 'edge_sheet.png'
if es.exists():
    sh = K.key(es); body = sh[..., 3] > .5; rows = body.mean(1) > .5; ys_ = np.where(rows)[0]
    gaps = np.where(np.diff(ys_) > 1)[0]; top0, top1, bot0, bot1 = ys_[0], ys_[gaps[0]], ys_[gaps[0] + 1], ys_[-1]
    D = 96; fade = np.clip((D - np.arange(D)) / 56, 0, 1)        # opaque for the first 40 px, fading to nothing at 96
    outer = sh[top0 - 10:top0 - 10 + D].copy(); outer[..., 3] *= fade[:, None]
    inner = sh[bot1 + 2 - D:bot1 + 2].copy(); inner[..., 3] *= fade[::-1][:, None]
    for t in 'ab':
        ref = K.medians(K.to_team(fr, K.REF[t]))
        for name, band in (('outer', outer), ('inner', inner)):
            Image.fromarray((np.clip(K.to_team(band, ref), 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT / f'edge_{name}_{t}.webp', quality=92)
# lacquered wood (wood2/wood2_sheet.png, Codex): the wood swatch above the magenta band becomes the material 'wood_lacquer' in each team's colour
ws = HERE / 'wood2' / 'wood2_sheet.png'
if ws.exists():
    im = np.asarray(Image.open(ws).convert('RGB')).astype(np.float32) / 255
    mag = (im[..., 0] > .8) & (im[..., 2] > .8) & (im[..., 1] < .35); magrow = mag.mean(1) > .5
    top_end = int(np.argmax(magrow)) - 4                                    # the swatch ends where the magenta band starts
    sq = min(top_end, im.shape[1]); sw = Image.fromarray((im[:sq, :sq] * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)
    a_ = np.dstack([np.asarray(sw).astype(np.float32) / 255, np.ones((1024, 1024), np.float32)])
    for t in 'ab':
        r = K.to_team(a_, K.medians(K.to_team(fr, K.REF[t])))
        Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8), 'RGBA').convert('RGB').save(OUT / 'mat' / f'wood_lacquer_{t}.webp', quality=90)
    MATS.append(('wood_lacquer', 'Wood · lacquered'))
# fine stained hardwood (wood3/wood3.png, Codex, painted without a reference so it would not copy the rippled woods), per team
w3 = HERE / 'wood3' / 'wood3.png'
if w3.exists():
    a_ = np.dstack([np.asarray(Image.open(w3).convert('RGB').resize((1024, 1024))).astype(np.float32) / 255, np.ones((1024, 1024), np.float32)])
    for t in 'ab':
        r = K.to_team(a_, K.medians(K.to_team(fr, K.REF[t])))
        Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8), 'RGBA').convert('RGB').save(OUT / 'mat' / f'wood_fine_{t}.webp', quality=90)
    MATS.append(('wood_fine', 'Wood · fine hardwood'))
# polished small-piece wood in the animals' painting hand (wood4/wood4.png, Codex, the lion as style reference), per team
w4 = HERE / 'wood4' / 'wood4.png'
if w4.exists():
    a_ = np.dstack([np.asarray(Image.open(w4).convert('RGB').resize((1024, 1024))).astype(np.float32) / 255, np.ones((1024, 1024), np.float32)])
    for t in 'ab':
        r = K.to_team(a_, K.medians(K.to_team(fr, K.REF[t])))
        Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8), 'RGBA').convert('RGB').save(OUT / 'mat' / f'wood_polished_{t}.webp', quality=90)
    MATS.append(('wood_polished', 'Wood · polished piece'))
# the number's own piece: today's stone without its colour, in three greys (made here, not by a canvas filter, which Safari ignores)
gs = np.asarray(Image.open(HERE / 'stone_2.png').convert('L')).astype(np.float32) / 255
gs = (gs - gs.mean()) * .9
for name, level in (('slate', .25), ('pewter', .47), ('bone', .72)):
    Image.fromarray((np.clip(gs + level, 0, 1) * 255).astype(np.uint8)).convert('RGB').save(OUT / f'piece_{name}.webp', quality=90)
# ebony for the number's inset: the polished-piece wood without its colour, very dark and a touch warm
if (HERE / 'wood4' / 'wood4.png').exists():
    eb = np.asarray(Image.open(HERE / 'wood4' / 'wood4.png').convert('L').resize((1024, 1024))).astype(np.float32) / 255
    eb = (eb - eb.mean()) * 1.1 + .17
    Image.fromarray((np.clip(np.dstack([eb * 1.06, eb, eb * .92]), 0, 1) * 255).astype(np.uint8)).save(OUT / 'piece_ebony.webp', quality=90)
# the polished piece with part of the weathered wood's grain blended back, so it reads as wood again (Martin, 2026-11-18)
for t in 'ab':
    pp, ww = OUT / 'mat' / f'wood_polished_{t}.webp', OUT / 'mat' / f'wood_weathered_{t}.webp'
    if pp.exists() and ww.exists():
        A = np.asarray(Image.open(pp).convert('RGB')).astype(np.float32); B = np.asarray(Image.open(ww).convert('RGB').resize((1024, 1024))).astype(np.float32)
        Bm = B - B.mean((0, 1)) + A.mean((0, 1))   # the weathered grain at the polished wood's own colour, so only the grain comes across
        Image.fromarray(np.clip(A * .3 + Bm * .7, 0, 255).astype(np.uint8)).save(OUT / 'mat' / f'wood_grain_{t}.webp', quality=90)
if (OUT / 'mat' / 'wood_grain_a.webp').exists(): MATS.append(('wood_grain', 'Wood · polished with grain'))
# the lion's painted scene (card/card_lion.png, Codex): its window cut out, and every pixel outside the painted window filled from the
# nearest painted one, so the scene covers our window wherever the painted window's shape falls short of it (it did at the notch)
cl = HERE / 'card' / 'card_lion.png'
if cl.exists():
    from scipy import ndimage
    im = np.asarray(Image.open(cl).convert('RGB')).astype(np.float32) / 255
    ys_, xs_ = np.where(im.max(2) > .24); im = im[ys_.min() - 4:ys_.max() + 5, xs_.min() - 4:xs_.max() + 5]
    r_, g_, b_ = im[..., 0], im[..., 1], im[..., 2]; win = ~((b_ > r_ + .08) & (b_ > g_)) & ~(im.max(2) < .2)
    lab, n = ndimage.label(win); win = ndimage.binary_fill_holes(lab == (np.argmax(ndimage.sum(win, lab, range(1, n + 1))) + 1))
    win = ndimage.binary_erosion(win, iterations=14)                     # well off the painted rim and its bevel
    ys_, xs_ = np.where(win); box = (slice(ys_.min(), ys_.max() + 1), slice(xs_.min(), xs_.max() + 1))
    sc, w_ = im[box], win[box]
    _, (iy, ix) = ndimage.distance_transform_edt(~w_, return_indices=True); sc = sc[iy, ix]
    Image.fromarray((np.clip(sc, 0, 1) * 255).astype(np.uint8)).save(OUT / 'scene_lion.webp', quality=92)
# the frame painted whole (frame2/frame_blue2.png, else frame_blue.png; Codex over frame2/template.png), its geometry corrected
# without repainting: along every direction from the centre, the painted band between its outer edge and its window is stretched
# onto the exact band of the settled geometry (rim 80, the even drawer), so all six sides are equally thick and every pixel is
# still the painting's own (Martin, 2026-11-18: "it needs to be perfect hexagon")
def exact_frame(path):
    from scipy import ndimage
    from PIL import ImageDraw
    fk = K.key(path); ys_, xs_ = np.where(fk[..., 3] > .5); crop = fk[ys_.min():ys_.max() + 1, xs_.min():xs_.max() + 1]
    w2, h2 = 2 * W, 2 * H
    src = np.asarray(Image.fromarray((np.clip(crop, 0, 1) * 255).astype(np.uint8), 'RGBA').resize((w2, h2), Image.LANCZOS)).astype(np.float32) / 255
    rim_ = 80; ap = W / 2 - rim_; r_ = ap / math.cos(math.pi / 6); T_ = math.tan(math.pi / 6)
    n_ = 2 * (H - H / 2 - 2 * ap / math.sqrt(3)) / 1.845; notch = H - .96 * n_ - .885 * n_
    lowR = H / 2 + r_ / 2; dx = (ap * T_ + lowR - notch) / (2 * T_); vy = notch + dx * T_; cx, cy = W / 2, H / 2
    hexp = [(cx + S * math.cos(-math.pi / 2 + k * math.pi / 3), cy + S * math.sin(-math.pi / 2 + k * math.pi / 3)) for k in range(6)]
    win = [(cx, cy - r_), (cx + ap, cy - r_ / 2), (cx + ap, lowR), (cx + dx, vy), (cx, notch), (cx - dx, vy), (cx - ap, lowR), (cx - ap, cy - r_ / 2)]
    m = Image.new('L', (w2, h2), 0); d = ImageDraw.Draw(m); d.polygon([(x * 2, y * 2) for x, y in hexp], fill=255); d.polygon([(x * 2, y * 2) for x, y in win], fill=0)
    tgt = np.asarray(m).astype(np.float32) / 255; ccx, ccy = w2 / 2, h2 / 2
    N = 4096; th = np.linspace(-math.pi, math.pi, N, endpoint=False); rr = np.arange(0, max(w2, h2), .5)
    def radii(alpha):
        xs = ccx + np.cos(th)[:, None] * rr[None]; ys = ccy + np.sin(th)[:, None] * rr[None]
        v = ndimage.map_coordinates(alpha, [ys.ravel(), xs.ravel()], order=1, cval=0).reshape(N, -1) > .5
        first = np.argmax(v, 1); last = v.shape[1] - 1 - np.argmax(v[:, ::-1], 1); return rr[first], rr[last]
    ri_s, ro_s = radii(src[..., 3]); ri_t, ro_t = radii(tgt)
    yy, xx = np.mgrid[0:h2, 0:w2].astype(np.float32); ang = np.arctan2(yy - ccy, xx - ccx); rad = np.hypot(yy - ccy, xx - ccx)
    idx = ((ang + math.pi) / (2 * math.pi) * N).astype(int) % N
    f = np.clip((rad - ri_t[idx]) / np.maximum(ro_t[idx] - ri_t[idx], 1), 0, 1); rs = ri_s[idx] + f * (ro_s[idx] - ri_s[idx])
    sx = ccx + np.cos(ang) * rs; sy = ccy + np.sin(ang) * rs
    out = np.dstack([ndimage.map_coordinates(src[..., c], [sy, sx], order=1) for c in range(3)] + [ndimage.gaussian_filter(tgt, .6)])
    return out
for tag, cand in (('1', 'frame_blue.png'), ('2', 'frame_blue2.png')):   # 1: the first painting, light from the upper left; 2: lit from directly above
    fb = HERE / 'frame2' / cand
    if fb.exists():
        ex = exact_frame(fb)
        for t in 'ab':
            r = K.to_team(ex, K.medians(K.to_team(fr, K.REF[t])))
            Image.fromarray((np.clip(r, 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT / f'frame{tag}_{t}.webp', quality=92)
# the frame built exactly and lit (Martin, 2026-11-18: an image model cannot hold the angles): the rim and the drawer are height
# surfaces from the settled geometry (rim 80, the even drawer at the bottom point, a fine gap between them), with softly rounded
# edges (the window's edge rounder, the outline nearly square so touching tokens meet cleanly), lit from directly above, the
# painted wood (polished with grain) as their colour, the drawer's grain turned to run down and its wood a little darker
def rendered_frame(team, drawer_dark=.15):
    from scipy import ndimage
    from PIL import ImageDraw
    k2 = 2; w2, h2 = W * k2, H * k2
    rim_ = 80; ap = W / 2 - rim_; r_ = ap / math.cos(math.pi / 6); T_ = math.tan(math.pi / 6)
    n_ = 2 * (H - H / 2 - 2 * ap / math.sqrt(3)) / 1.845; notch = H - .96 * n_ - .885 * n_
    lowR = H / 2 + r_ / 2; dx = (ap * T_ + lowR - notch) / (2 * T_); vy = notch + dx * T_; cx, cy = W / 2, H / 2
    hexp = [(cx + S * math.cos(-math.pi / 2 + k * math.pi / 3), cy + S * math.sin(-math.pi / 2 + k * math.pi / 3)) for k in range(6)]
    win = [(cx, cy - r_), (cx + ap, cy - r_ / 2), (cx + ap, lowR), (cx + dx, vy), (cx, notch), (cx - dx, vy), (cx - ap, lowR), (cx - ap, cy - r_ / 2)]
    yAt = lambda x: H - abs(x - cx) * T_
    drw = [(cx, notch), (cx + dx, vy), (cx + dx, yAt(cx + dx)), (cx, H), (cx - dx, yAt(cx - dx)), (cx - dx, vy)]
    def mask(polys_fill):
        m = Image.new('L', (w2 * 2, h2 * 2), 0); d = ImageDraw.Draw(m)
        for poly, f in polys_fill: d.polygon([(x * k2 * 2, y * k2 * 2) for x, y in poly], fill=f)
        return np.asarray(m.resize((w2, h2), Image.LANCZOS)).astype(np.float32) / 255
    hexm = mask([(hexp, 255)]); winm = mask([(win, 255)]); drwm = mask([(drw, 255)])
    gap = 1.0 * k2   # the joint, in output pixels: a hairline, the drawer flush in its slot
    rimm = (hexm > .5) & (winm < .5) & (ndimage.distance_transform_edt(drwm < .5) > gap / 2)
    drawm = (drwm > .5) & (ndimage.distance_transform_edt(drwm > .5) > gap / 2) & (hexm > .5)
    def bump(region, r_in, r_out_fn):
        # height 0..1 inside the region, rounded off within r of its edge (a quarter circle profile)
        d = ndimage.distance_transform_edt(region); t = np.clip(d / r_in, 0, 1); return np.sqrt(1 - (1 - t) ** 2) * region
    # the rim: rounder toward the window (radius 13 px of the token), nearly square on the outline (2 px), joint edges 4 px
    d_win = ndimage.distance_transform_edt(winm < .5); d_out = ndimage.distance_transform_edt(hexm > .5); d_drw = ndimage.distance_transform_edt(~(drwm > .5) | ~rimm) if False else ndimage.distance_transform_edt(rimm)
    prof = lambda d, r: np.sqrt(1 - (1 - np.clip(d / r, 0, 1)) ** 2)
    h_rim = np.minimum.reduce([prof(d_win, 8 * k2), prof(d_out, 2 * k2), prof(d_drw, .8 * k2)]) * rimm
    h_drw = np.minimum(prof(ndimage.distance_transform_edt(drawm), .8 * k2), prof(d_out, 2 * k2)) * drawm   # square edges at the joint, as the rim's
    hgt = np.maximum(h_rim, h_drw) * 9 * k2   # the slab's thickness in output pixels, for the slopes' steepness
    hgt = ndimage.gaussian_filter(hgt, .8)
    gy, gx = np.gradient(hgt); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)   # light from directly above: brightness is how much the surface faces up
    occl = 1 - .35 * np.clip(1 - ndimage.gaussian_filter((rimm | drawm).astype(np.float32), 2.5 * k2), 0, 1) * (rimm | drawm)   # a little darker in the joint and at edges
    # the wood
    tex = np.asarray(Image.open(OUT / 'mat' / f'wood_grain_{team}.webp').convert('RGB').resize((1024, 1024))).astype(np.float32) / 255
    def cover(t_, w_, h_):   # one piece of wood scaled to cover the token, no repeats
        sz = max(w_, h_); im_ = Image.fromarray((t_ * 255).astype(np.uint8)).resize((sz, sz), Image.LANCZOS); a_ = np.asarray(im_).astype(np.float32) / 255
        return a_[(sz - h_) // 2:(sz - h_) // 2 + h_, (sz - w_) // 2:(sz - w_) // 2 + w_]
    alb = cover(tex, w2, h2); albd = cover(np.ascontiguousarray(np.rot90(tex)), w2, h2) * (1 - drawer_dark)
    albd = albd * (alb[drawm].mean(0) / np.maximum(albd[drawm].mean(0), 1e-3)) * (1 - drawer_dark)   # the same wood as the rim, then darker
    col = np.where(drawm[..., None], albd, alb)
    shade = (.66 + .34 * nz ** 1.6) * occl
    sheen = .10 * nz ** 40 * (rimm | drawm)
    rgb = np.clip(col * shade[..., None] + sheen[..., None], 0, 1)
    alpha = np.clip(hexm - winm, 0, 1)
    return np.dstack([rgb, alpha])
if (OUT / 'mat' / 'wood_grain_a.webp').exists():
    for t in 'ab':
        Image.fromarray((rendered_frame(t) * 255).astype(np.uint8), 'RGBA').save(OUT / f'frame3_{t}.webp', quality=92)
# the painted edges lit from directly above (edge2/edge2_sheet.png, Codex): the rounded drop into the window (top strip, its lower
# edge on the window) and the drawer's joint (bottom strip, the gap across its middle); each cut to a band that fades into the
# wood around it, put in each team's colour; the page lays them along the exact geometry
e2 = HERE / 'edge2' / 'edge2_sheet.png'
if e2.exists():
    sh = K.key(e2); rows = (sh[..., 3] > .5).mean(1) > .5; ys_ = np.where(rows)[0]; gaps = np.where(np.diff(ys_) > 1)[0]
    t0, t1, b0, b1 = ys_[0], ys_[gaps[0]], ys_[gaps[0] + 1], ys_[-1]
    D = 110; inner = sh[t1 + 1 - D:t1 + 1].copy(); inner[..., 3] *= np.clip(np.arange(D) / 50, 0, 1)[:, None]   # opaque at the window, fading upward
    lum = sh[b0 + 20:b1 - 20, :, :3].mean((1, 2)); seam = b0 + 20 + int(np.argmin(lum)); J = 16
    joint = sh[seam - J:seam + J + 1].copy(); joint[..., 3] *= np.clip(1 - np.abs(np.arange(2 * J + 1) - J) / J, 0, 1)[:, None] ** .7
    # light and shadow only, not the strip's own colour: each pixel's brightness against the plain wood's, as white or black at
    # that strength, so the rim keeps one colour and the strips only shape it (the coloured strips read as a ring inside the rim)
    def shading(band, flat):
        L = band[..., :3].mean(2) / max(flat, 1e-3); a = np.clip(np.abs(1 - L) * 1.3, 0, .8) * band[..., 3]
        v = (L > 1).astype(np.float32); return np.dstack([v, v, v, a])
    flat_in = sh[t0 + 10:t0 + 60, :, :3].mean(); flat_j = sh[b0 + 10:b0 + 50, :, :3].mean()
    for name, band in (('inner2', shading(inner, flat_in)), ('joint2', shading(joint, flat_j))):
        for t in 'ab': Image.fromarray((np.clip(band, 0, 1) * 255).astype(np.uint8), 'RGBA').save(OUT / f'edge_{name}_{t}.webp', quality=92)
src = (HERE / 'rim.src.html').read_text().replace('__GEO__', json.dumps(geo)).replace('__MATS__', json.dumps(MATS)).replace('__ANIMALS__', json.dumps(['lion', 'beaver', 'elephant', 'orca', 'raccoon', 'hare', 'cheetah']))
(OUT / 'index.html').write_text(src)
