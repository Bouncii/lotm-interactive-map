"""Redessine le plan de Tingen aux couleurs de l'atlas d'après la carte de l'édition
hongkongaise du roman (« Map of Tingen Clean Version », wiki LotM).

    python -I scripts/trace-tingen.py <carte_source>

Écrit scripts/data/tingen-geometry.json : les formes du plan, en pixels du plan final
(1600 px de large). scripts/generate-city-maps.mjs les dessine en SVG, avec le cartouche et le
cadre, pour produire public/maps/cities/tingen.svg.

Le plan n'est pas une copie de la carte : on ne lui emprunte que les formes générales.
  - silhouette de la ville, faubourgs et parcs : extraits de la carte source, puis lissés ;
  - fleuves (Tussock et Khoy) et grandes avenues : tracés à la main ci-dessous ;
  - îlots : grille de pâtés de maisons, orientée par quartier, découpée par la silhouette.
Coordonnées exprimées pour la carte source ramenée à 1000 px de large, en (x, y).
"""
import json
import math
import random
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent / 'lib'))  # -I n'ajoute pas le dossier du script
from contours import marching_squares, ring_area, simplify  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'scripts/data/tingen-geometry.json'

OUT_W = 1600  # largeur du plan (viewBox du SVG)
SS = 2  # suréchantillonnage, pour l'anticrénelage
K = OUT_W * SS / 1000  # pixels de travail par pixel source

# Zones de la carte source à ignorer (x0, y0, x1, y1) : cartouches, rose des vents, et le
# ruisseau de l'extrême est, coupé par le cadre.
DECOR = [
    (55, 35, 202, 156),  # cartouche du titre
    (28, 436, 310, 706),  # carte de situation
    (400, 590, 740, 672),  # légende et échelle
    (800, 362, 902, 525),  # rose des vents
    (925, 110, 1000, 250),  # ruisseau de l'est
]
MARGIN = 34  # cadre de la carte source

# Fleuves : points (x, y) et largeur. La Tussock vient de l'ouest, longe la ville au sud puis
# file au sud-est ; la Khoy descend des collines du nord et la rejoint à travers l'East Borough.
TUSSOCK = [
    ((-10, 215), 24), ((40, 240), 24), ((120, 280), 26), ((200, 323), 28), ((280, 360), 30),
    ((360, 396), 34), ((428, 428), 38), ((492, 470), 40), ((540, 484), 42), ((600, 492), 42),
    ((650, 493), 42), ((690, 500), 44), ((706, 530), 44), ((718, 575), 46), ((735, 620), 48),
    ((758, 690), 50), ((775, 730), 50),
]
KHOY = [
    ((790, -5), 9), ((784, 28), 9), ((772, 62), 9), ((759, 106), 10), ((751, 150), 10),
    ((746, 200), 10), ((742, 260), 10), ((737, 330), 11), ((728, 400), 11), ((712, 450), 12),
    ((700, 482), 14),
]
LAKE = ((220, 190), (14, 12))  # étang du parc nord-ouest : centre, demi-axes

# Grandes avenues, rayonnant depuis la place centrale (577, 263).
ROADS = [
    [(575, 40), (577, 263), (585, 430), (583, 452)],
    [(300, 300), (460, 302), (700, 293), (805, 300)],
    [(360, 110), (453, 167), (577, 263)],
    [(577, 263), (707, 230), (787, 113), (840, 55), (900, 20)],
    [(460, 60), (460, 153), (467, 427), (462, 470), (452, 540)],
    [(464, 414), (600, 415), (780, 410)],
    [(577, 263), (500, 330), (415, 398)],
    [(700, 50), (705, 230), (710, 400)],
    [(577, 263), (650, 340), (735, 405)],
    [(805, 300), (870, 300), (905, 330)],
]
PLAZA = ((577, 263), 9)  # place centrale

# Quartiers : germe (x, y), orientation de la grille (rad), teinte du sol (RVB).
DISTRICTS = [
    ((500, 110), 0.02, (46, 42, 34)),  # North
    ((360, 300), -0.04, (43, 40, 32)),  # West
    ((600, 235), 0.10, (58, 49, 34)),  # Golden Indus
    ((715, 250), -0.40, (43, 40, 32)),  # East
    ((560, 360), 0.0, (44, 40, 32)),  # South
    ((560, 445), 0.06, (42, 44, 40)),  # Docks
    ((830, 300), 0.0, (38, 42, 46)),  # universités
]

# --------------------------------------------------------------------------- masques
def blur(a, r):
    return np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=float)


def morph(mask, size, op):
    size |= 1  # les filtres de rang veulent une taille impaire
    f = ImageFilter.MaxFilter(size) if op == 'max' else ImageFilter.MinFilter(size)
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(f)) > 127


def close(mask, size):
    return morph(morph(mask, size, 'max'), size, 'min')


def open_(mask, size):
    return morph(morph(mask, size, 'min'), size, 'max')


def components(mask, min_area):
    """Garde les composantes connexes (4-voisinage) d'au moins min_area pixels."""
    h, w = mask.shape
    seen = np.zeros_like(mask)
    keep = np.zeros_like(mask)
    for y0, x0 in zip(*np.nonzero(mask)):
        if seen[y0, x0]:
            continue
        q, pix = deque([(y0, x0)]), []
        seen[y0, x0] = True
        while q:
            y, x = q.popleft()
            pix.append((y, x))
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    q.append((ny, nx))
        if len(pix) >= min_area:
            ys, xs = zip(*pix)
            keep[ys, xs] = True
    return keep


def fill_holes(mask):
    """Bouche les trous : tout ce qui n'est pas relié au bord est rempli."""
    h, w = mask.shape
    bg = ~mask
    seen = np.zeros_like(mask)
    q = deque([(y, x) for y in range(h) for x in (0, w - 1) if bg[y, x]] + [(y, x) for x in range(w) for y in (0, h - 1) if bg[y, x]])
    for y, x in q:
        seen[y, x] = True
    while q:
        y, x = q.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < h and 0 <= nx < w and bg[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                q.append((ny, nx))
    return ~seen


def source_masks(path):
    """Silhouette de la ville, blocs des faubourgs et parcs, à 1000 px de large."""
    src = Image.open(path).convert('RGB')
    work = src.resize((1000, round(src.height * 1000 / src.width)), Image.LANCZOS)
    rgb = np.asarray(work, dtype=float)
    lum = rgb.mean(axis=2)
    h, w = lum.shape
    erase = np.zeros((h, w), bool)
    erase[:MARGIN], erase[-MARGIN:], erase[:, :MARGIN], erase[:, -MARGIN:] = True, True, True, True
    for x0, y0, x1, y1 in DECOR:
        erase[y0:y1, x0:x1] = True
    lum[erase] = 255
    rgb[erase] = 255

    mean = blur(lum, 3)
    std = np.sqrt(np.maximum(blur(lum ** 2 / 255, 3) * 255 - mean ** 2, 0))
    m1 = blur(lum, 1.2)
    fine = blur(np.sqrt(np.maximum(blur(lum ** 2 / 255, 1.2) * 255 - m1 ** 2, 0)), 3)
    tint = blur(np.clip(rgb[..., 1] - (rgb[..., 0] + rgb[..., 2]) / 2 + 128, 0, 255), 4) - 128
    park = components(open_(close((tint > 8) & (mean < 215), 5), 3), 150)
    water = components(open_(close((mean < 175) & (mean > 60) & (fine < 13) & ~park, 11), 5), 900)
    built = (blur(lum, 5) < 236) & ~morph(water, 11, 'max') & ~park
    city = fill_holes(components(open_(close(built, 9), 7), 4000)) & ~water
    suburbs = components((mean < 150) & (std < 35) & ~water & ~park & ~city, 25)
    return city, suburbs, park, (w, h)


# --------------------------------------------------------------------------- dessin
def P(pt):
    return (pt[0] * K, pt[1] * K)


def smooth(pts, n=8):
    """Courbe de Catmull-Rom passant par les points."""
    if len(pts) < 3:
        return pts
    ext = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for k in range(n):
            t = k / n
            out.append(tuple(
                0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                       + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t ** 3)
                for j in range(2)))
    out.append(pts[-1])
    return out


def river_path(river):
    """Courbe lissée et largeurs interpolées (pixels de travail)."""
    pts = [P(p) for p, _ in river]
    ws = [w * K for _, w in river]
    curve = smooth(pts)
    n = len(curve)
    widths = [np.interp(i / (n - 1), np.linspace(0, 1, len(ws)), ws) for i in range(n)]
    return curve, widths


def thick(draw, curve, widths, fill, extra=0):
    for i in range(len(curve) - 1):
        w = (widths[i] + widths[i + 1]) / 2 + extra
        draw.line([curve[i], curve[i + 1]], fill=fill, width=max(1, round(w)))
    for (x, y), w in zip(curve, widths):
        r = (w + extra) / 2
        draw.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def polyline(draw, pts, fill, width):
    draw.line(pts, fill=fill, width=width, joint='curve')
    r = width / 2
    for x, y in (pts[0], pts[-1]):
        draw.ellipse([x - r, y - r, x + r, y + r], fill=fill)


def upscale(mask, size, radius):
    """Agrandit un masque source à la taille de travail et en lisse les contours."""
    im = Image.fromarray((mask * 255).astype(np.uint8)).resize(size, Image.BILINEAR)
    return np.asarray(im.filter(ImageFilter.GaussianBlur(radius))) > 127


def mask_rings(mask, tol=0.6, min_area=6):
    """Contours d'un masque (pixels de travail), lissés d'un léger flou puis simplifiés."""
    field = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)), dtype=float) / 255
    rings = (simplify(r, tol) for r in marching_squares(field, sigma=0))
    return [r for r in rings if r and ring_area(r) >= min_area]


def voronoi_cell(i, seeds, W, H):
    """Cellule de Voronoï du germe i dans le rectangle [0, W] x [0, H] (Sutherland-Hodgman)."""
    poly = [(0, 0), (W, 0), (W, H), (0, H)]
    si = seeds[i]
    for j, sj in enumerate(seeds):
        if j == i:
            continue
        n = (sj[0] - si[0], sj[1] - si[1])
        c = ((sj[0] ** 2 + sj[1] ** 2) - (si[0] ** 2 + si[1] ** 2)) / 2  # côté de i : p·n <= c
        side = lambda p: p[0] * n[0] + p[1] * n[1] - c
        out = []
        for k, cur in enumerate(poly):
            prev = poly[k - 1]
            a, b = side(prev), side(cur)
            if (a <= 0) != (b <= 0):
                t = a / (a - b)
                out.append((prev[0] + (cur[0] - prev[0]) * t, prev[1] + (cur[1] - prev[1]) * t))
            if b <= 0:
                out.append(cur)
        poly = out
    return poly


def main():
    city_s, suburbs_s, park_s, (w, h) = source_masks(sys.argv[1])
    W, H = round(w * K), round(h * K)
    rand = random.Random(1349)

    city = upscale(city_s, (W, H), 7 * SS)
    park = upscale(park_s, (W, H), 4 * SS)
    suburbs = upscale(morph(suburbs_s, 3, 'max'), (W, H), 2 * SS)
    city &= ~park

    # Masques des fleuves et des avenues, pour éloigner les îlots.
    rivers = [river_path(TUSSOCK), river_path(KHOY)]
    roads = [[P(p) for p in smooth(r, 6)] for r in ROADS]
    keep_out = Image.new('L', (W, H), 0)
    kd = ImageDraw.Draw(keep_out)
    for curve, widths in rivers:
        thick(kd, curve, widths, 255, extra=10 * SS)
    for r in roads:
        polyline(kd, r, 255, 16 * SS)
    lx, ly = P(LAKE[0])
    rx, ry = LAKE[1][0] * K, LAKE[1][1] * K
    kd.ellipse([lx - rx - 8 * SS, ly - ry - 8 * SS, lx + rx + 8 * SS, ly + ry + 8 * SS], fill=255)
    keep_out = np.asarray(keep_out) > 127
    water_only = Image.new('L', (W, H), 0)
    wd = ImageDraw.Draw(water_only)
    for curve, widths in rivers:
        thick(wd, curve, widths, 255)
    water_only = np.asarray(water_only) > 127
    # La silhouette source a été découpée par ses propres berges : on la prolonge jusqu'aux
    # fleuves tracés à la main, pour ne pas laisser de bande vide le long des quais.
    near_river = morph(water_only, 41 * SS, 'max')
    city |= morph(city, 41 * SS, 'max') & near_river & ~water_only & ~park

    # Quartiers : cellules de Voronoï des germes ; `owner` donne le quartier de chaque pixel.
    seeds = [P(s) for s, _, _ in DISTRICTS]
    q = 8
    gy, gx = np.mgrid[0:H:q, 0:W:q]
    sa = np.array(seeds)
    dist = (gx[..., None] - sa[:, 0]) ** 2 + (gy[..., None] - sa[:, 1]) ** 2
    owner = np.asarray(Image.fromarray(dist.argmin(axis=2).astype(np.uint8)).resize((W, H), Image.NEAREST))
    ground = city & ~water_only

    # Campagne : champs et bosquets autour de la ville.
    fields, trees = [], []
    near_city = morph(city | suburbs, 31, 'max')
    for _ in range(170):
        x, y = rand.uniform(0, W), rand.uniform(0, H)
        if near_city[int(y), int(x)] or keep_out[int(y), int(x)] or park[int(y), int(x)]:
            continue
        if rand.random() < 0.5:
            fw, fh, a = rand.uniform(30, 70) * SS * 0.7, rand.uniform(20, 40) * SS * 0.7, math.radians(rand.uniform(-20, 20))
            fields.append([(x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a))
                           for dx, dy in ((0, 0), (fw, 0), (fw, fh), (0, fh))])
        else:
            trees.append((x, y, rand.uniform(4, 9) * SS))

    # Îlots : grille orientée par quartier, découpée par la silhouette (rétrécie d'une marge).
    blocks = []
    inner = morph(city, 9 * SS, 'min')
    step = 22 * SS
    for idx, (seed, angle, _) in enumerate(DISTRICTS):
        cx, cy = P(seed)
        ca, sa_ = math.cos(angle), math.sin(angle)
        span = max(W, H)
        for gxi in np.arange(-span, span, step):
            for gyi in np.arange(-span, span, step * 0.8):
                x = cx + gxi * ca - gyi * sa_
                y = cy + gxi * sa_ + gyi * ca
                if not (0 <= x < W and 0 <= y < H) or owner[int(y), int(x)] != idx:
                    continue
                bw = step * rand.uniform(0.58, 0.82)
                bh = step * 0.8 * rand.uniform(0.55, 0.8)
                corners = [(x + dx * ca - dy * sa_, y + dx * sa_ + dy * ca)
                           for dx, dy in ((-bw / 2, -bh / 2), (bw / 2, -bh / 2), (bw / 2, bh / 2), (-bw / 2, bh / 2))]
                ok = all(0 <= px < W and 0 <= py < H and inner[int(py), int(px)] and not keep_out[int(py), int(px)]
                         and not park[int(py), int(px)] for px, py in corners + [(x, y)])
                if ok and rand.random() > 0.08:
                    blocks.append(corners)

    # Ponts : là où une avenue franchit un fleuve, un peu au-delà des berges.
    bridges = []
    for r in roads:
        dense = []
        for (x1, y1), (x2, y2) in zip(r, r[1:]):
            n = max(1, int(math.hypot(x2 - x1, y2 - y1) / 2))
            dense += [(x1 + (x2 - x1) * k / n, y1 + (y2 - y1) * k / n) for k in range(n)]
        inside = [0 <= x < W and 0 <= y < H and water_only[int(y), int(x)] for x, y in dense]
        i = 0
        while i < len(dense):
            if not inside[i]:
                i += 1
                continue
            j = i
            while j + 1 < len(dense) and inside[j + 1]:
                j += 1
            bridges.append([dense[max(0, i - 6 * SS)], dense[min(len(dense) - 1, j + 6 * SS)]])
            i = j + 1

    # Export, en pixels du plan final (1 px de travail = 1/SS px).
    v = lambda n: round(n / SS, 1)
    pt = lambda p: [v(p[0]), v(p[1])]
    pts = lambda ring: [pt(p) for p in ring]
    geometry = {
        'width': OUT_W,
        'height': round(H / SS),
        'districts': [{'tint': '#%02x%02x%02x' % tint, 'cell': pts(voronoi_cell(i, seeds, W, H))}
                      for i, (_, _, tint) in enumerate(DISTRICTS)],
        'ground': [pts(r) for r in mask_rings(ground)],
        'parks': [pts(r) for r in mask_rings(park)],
        'suburbs': [pts(r) for r in mask_rings(suburbs, tol=0.4, min_area=2)],
        'lake': {'at': pt((lx, ly)), 'r': [v(rx), v(ry)]},
        'fields': [pts(f) for f in fields],
        'trees': [[v(x), v(y), v(r)] for x, y, r in trees],
        'blocks': [pts(b) for b in blocks],
        'roads': [pts(r) for r in roads],
        'plaza': {'at': pt(P(PLAZA[0])), 'r': v(PLAZA[1] * K)},
        'rivers': [{'line': pts(c), 'widths': [v(x) for x in ws]} for c, ws in rivers],
        'bridges': [pts(b) for b in bridges],
    }
    OUT.write_text(json.dumps(geometry, separators=(',', ':')), encoding='utf-8')
    print(f'Géométrie écrite : {OUT} ({len(blocks)} îlots, {len(geometry["ground"])} contours de ville)')


if __name__ == '__main__':
    main()
