"""
Trace la géométrie du monde à partir de deux cartes de référence de fans :

  1. « Map of the Lord of Mysteries World » (cartographe : 阿憾空城, nettoyage et
     mise en page : SooVouna). Vue du monde entier, avec le relief.
  2. « 诡秘之主世界地图 2.1 » (auteur : 阙憾空梦, traduction : aptop6). Continents
     Nord et Sud, pays, rivières, archipels.

Usage (nécessite Python 3, numpy et Pillow) :

  python scripts/trace-reference.py <World_Map.webp> <Map_of_World_2.1.webp> scripts/data/world-geometry.json

Les images ne sont pas versionnées. Seule la géométrie extraite l'est, et le
générateur SVG (scripts/generate-map.mjs) la lit.

Principe :
  - masque terre/mer par couleur, ouverture et fermeture morphologiques, bouchage des trous ;
  - recalage affine de la carte 2 sur la carte 1, calculé à partir des boîtes
    englobantes des continents Nord et Sud ;
  - contours par marching squares sur un masque flouté, puis simplification
    Douglas-Peucker ;
  - pays de la carte 2 par classification de couleur (avec graines par pays) ;
  - rivières : traits bleus à l'intérieur des terres de la carte 2 ;
  - relief : zones claires ou enneigées des terres de la carte 1.

Le monde final est la carte 1 à l'échelle WORLD_SCALE.
"""
import json
import sys
from collections import deque

import numpy as np
from PIL import Image

WORLD_SCALE = 5

# Reliefs placés à la main, d'après les crêtes enneigées de la carte 1 et les
# chaînes nommées de la carte 2. 'src' indique la carte des coordonnées.
MOUNTAINS = [
    {'name': 'Monts Amul', 'kind': 'range', 'src': 2, 'pts': [(270, 480), (292, 458), (318, 437), (346, 414)]},
    {'name': 'Monts Herancis', 'kind': 'range', 'src': 2,
     'pts': [(300, 590), (340, 603), (375, 617), (410, 632), (440, 650), (462, 672), (478, 698)]},
    {'name': "Chaîne d'Amantha", 'kind': 'range', 'src': 2, 'pts': [(552, 578), (575, 582), (600, 588), (630, 598)]},
    {'name': 'Mont Vark', 'kind': 'range', 'src': 2, 'pts': [(598, 625), (622, 626), (648, 628)]},
    {'name': 'Île de Sonia', 'kind': 'range', 'src': 2, 'pts': [(768, 503), (788, 514), (808, 528)]},
    {'name': 'Hauts Plateaux Centraux', 'kind': 'hills', 'src': 2, 'pts': [(440, 718)], 'r': 28},
    {'name': "Hautes Terres de l'Étoile", 'kind': 'hills', 'src': 2, 'pts': [(632, 1250)], 'r': 34},
    {'name': 'Forêts Primitives', 'kind': 'forest', 'src': 2, 'pts': [(858, 1195), (862, 1260), (858, 1330)]},
    {'name': '', 'kind': 'range', 'src': 1, 'pts': [(843, 73), (855, 95), (873, 120)]},
    {'name': '', 'kind': 'range', 'src': 1, 'pts': [(933, 83), (940, 110), (953, 140)]},
    {'name': '', 'kind': 'range', 'src': 1, 'pts': [(857, 113), (870, 125), (887, 140)]},
    {'name': '', 'kind': 'range', 'src': 1, 'pts': [(883, 173), (905, 183), (933, 197)]},
    {'name': '', 'kind': 'hills', 'src': 1, 'pts': [(795, 258)], 'r': 13},
    {'name': '', 'kind': 'hills', 'src': 1, 'pts': [(796, 148)], 'r': 6},
]

# Points nommés (pour placer villes et étiquettes dans src/data).
ANCHORS = {
    2: {
        'trier': (333.5, 695), 'bayman': (312.5, 640), 'elena': (317.5, 757.5), 'holy-temple-knowledge': (378.5, 744),
        'feynapotter-city': (433.5, 828.5), 'seville': (500, 872.5), 'eskelson': (530, 905), 'conant': (571.5, 822.5),
        'constant': (507.5, 657.5), 'tingen': (600, 687.5), 'stoen': (634, 669), 'enmat': (657.5, 687.5),
        'backlund': (616, 734), 'pritz': (635, 756), 'oak-island': (640, 767.5), 'holy-cathedral': (592.5, 600),
        'damir': (664, 815), 'bansy': (695, 830), 'st-millom': (427.5, 465), 'indaw': (484, 521), 'rolls': (661, 559),
        'pasu': (775, 735), 'bayam': (845, 902.5), 'galagos': (818.5, 901), 'tiana': (735, 884), 'oravi': (965, 856.5),
        'dinos': (956.5, 782.5), 'nas': (1122.5, 760), 'toscarter': (1094, 852.5), 'dilynius': (801, 950),
        'waypoint': (672.5, 1015), 'symeem': (890, 890), 'sonia-island': (788, 515), 'abyss-maelstrom': (795, 402),
        'behrens': (656.7, 1140), 'cookawa': (621.3, 1192), 'caesar': (690, 1196.7), 'kolain': (793.3, 1140),
        'ttniks': (776.7, 1172), 'konotop': (920, 1174.7), 'alethe': (924.7, 1221.3),
        'l-feysac': (520, 418), 'l-plains-evernight': (540, 350), 'l-intis': (265, 640), 'l-loen': (580, 740),
        'l-feynapotter': (430, 810), 'l-masin': (345, 752), 'l-segar': (282, 800), 'l-lenburg': (476, 722),
        'l-midseashire': (493, 585), 'l-desi-bay': (535, 870), 'l-west-balam': (580, 1330), 'l-east-balam': (905, 1340),
        'l-haagenti': (613, 1380), 'l-harvest': (903, 1370), 'l-paz': (720, 1262), 'l-aurak': (60, 820),
        'l-theros': (355, 965), 'l-beluga': (1100, 800), 'l-gargas': (1060, 720), 'l-rorsted': (850, 860),
        'l-berserk': (560, 1080), 'l-sonia-sea': (1000, 640), 'l-north-sea': (450, 130), 'l-fog-sea': (110, 650),
    },
    1: {
        'silver-city': (783, 151), 'l-nation-gold': (790, 128), 'l-kingdom-silver': (828, 147),
        'l-forsaken': (870, 178), 'l-west': (75, 125), 'l-ruins-sea': (700, 220), 'l-polar-sea': (550, 410),
        'primitive-island': (282, 148),
    },
}


# ───────────────────────────── outils raster ─────────────────────────────
def disk_or(m, r):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if (dx or dy) and dx * dx + dy * dy <= r * r:
                out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out


def dilate(m, r):
    return disk_or(m, r) if r > 0 else m


def erode(m, r):
    return ~disk_or(~m, r) if r > 0 else m


def label(mask):
    """Composantes 4-connexes. Retourne (labels, liste de (aire, bbox, centroïde))."""
    h, w = mask.shape
    lab = np.zeros((h, w), np.int32)
    comps = []
    ys, xs = np.nonzero(mask)
    cur = 0
    for y0, x0 in zip(ys, xs):
        if lab[y0, x0]:
            continue
        cur += 1
        q = deque([(y0, x0)])
        lab[y0, x0] = cur
        n = 0
        sy = sx = 0
        minx = maxx = x0
        miny = maxy = y0
        while q:
            y, x = q.popleft()
            n += 1
            sy += y
            sx += x
            minx, maxx, miny, maxy = min(minx, x), max(maxx, x), min(miny, y), max(maxy, y)
            for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                    lab[ny, nx] = cur
                    q.append((ny, nx))
        comps.append({'id': cur, 'area': n, 'bbox': (minx, miny, maxx, maxy), 'c': (sx / n, sy / n)})
    return lab, comps


def fill_holes(land):
    lab, comps = label(~land)
    h, w = land.shape
    border = set(lab[0, :]) | set(lab[-1, :]) | set(lab[:, 0]) | set(lab[:, -1])
    border.discard(0)
    return ~np.isin(lab, list(border))


def blur(field, sigma):
    r = int(3 * sigma)
    k = np.exp(-(np.arange(-r, r + 1) ** 2) / (2 * sigma * sigma))
    k /= k.sum()
    f = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, field)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 1, f)


# ───────────────────────────── contours ─────────────────────────────
def marching_squares(mask, sigma=1.0, level=0.5):
    """Contours fermés (liste de listes de (x, y)) d'un masque booléen."""
    f = np.pad(blur(mask.astype(float), sigma) if sigma else mask.astype(float), 1)
    h, w = f.shape
    a, b, c, d = f[:-1, :-1], f[:-1, 1:], f[1:, 1:], f[1:, :-1]
    hi = np.maximum(np.maximum(a, b), np.maximum(c, d))
    lo = np.minimum(np.minimum(a, b), np.minimum(c, d))
    cells = np.argwhere((hi >= level) & (lo < level))

    def interp(p1, p2, v1, v2):
        t = (level - v1) / (v2 - v1)
        return (p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1]))

    adj = {}
    pts = {}

    def link(k1, k2):
        adj.setdefault(k1, []).append(k2)
        adj.setdefault(k2, []).append(k1)

    for i, j in cells:
        va, vb, vc, vd = f[i, j], f[i, j + 1], f[i + 1, j + 1], f[i + 1, j]
        # coins : a(j,i) b(j+1,i) c(j+1,i+1) d(j,i+1) ; arêtes : haut, droite, bas, gauche
        edges = {
            't': (('h', i, j), (j, i), (j + 1, i), va, vb),
            'r': (('v', i, j + 1), (j + 1, i), (j + 1, i + 1), vb, vc),
            'b': (('h', i + 1, j), (j, i + 1), (j + 1, i + 1), vd, vc),
            'l': (('v', i, j), (j, i), (j, i + 1), va, vd),
        }
        crossing = [e for e, (_, _, _, v1, v2) in edges.items() if (v1 >= level) != (v2 >= level)]
        for e in crossing:
            key, p1, p2, v1, v2 = edges[e]
            if key not in pts:
                pts[key] = interp(p1, p2, v1, v2)
        ks = {e: edges[e][0] for e in crossing}
        if len(crossing) == 2:
            link(ks[crossing[0]], ks[crossing[1]])
        elif len(crossing) == 4:
            centre = (va + vb + vc + vd) / 4
            if (va >= level) == (centre >= level):
                link(ks['t'], ks['r'])
                link(ks['b'], ks['l'])
            else:
                link(ks['t'], ks['l'])
                link(ks['b'], ks['r'])

    rings = []
    seen = set()
    for start in adj:
        if start in seen:
            continue
        ring = [start]
        seen.add(start)
        prev, cur = None, start
        while True:
            nxt = [n for n in adj[cur] if n != prev and n not in seen]
            if not nxt:
                break
            prev, cur = cur, nxt[0]
            seen.add(cur)
            ring.append(cur)
        if len(ring) >= 4:
            rings.append([(pts[k][0] - 1, pts[k][1] - 1) for k in ring])
    return rings


def simplify(ring, tol):
    def dp(p):
        if len(p) < 3:
            return p
        (x1, y1), (x2, y2) = p[0], p[-1]
        dx, dy = x2 - x1, y2 - y1
        n = (dx * dx + dy * dy) ** 0.5 or 1e-9
        dmax, idx = 0, 0
        for k in range(1, len(p) - 1):
            d = abs(dy * p[k][0] - dx * p[k][1] + x2 * y1 - y2 * x1) / n
            if d > dmax:
                dmax, idx = d, k
        if dmax > tol:
            return dp(p[: idx + 1])[:-1] + dp(p[idx:])
        return [p[0], p[-1]]

    far = max(range(len(ring)), key=lambda k: (ring[k][0] - ring[0][0]) ** 2 + (ring[k][1] - ring[0][1]) ** 2)
    out = dp(ring[: far + 1])[:-1] + dp(ring[far:] + [ring[0]])[:-1]
    return out if len(out) >= 3 else []


def ring_area(r):
    return abs(sum(r[k][0] * r[k - 1][1] - r[k - 1][0] * r[k][1] for k in range(len(r)))) / 2


# ───────────────────────────── masques ─────────────────────────────
def channels(a):
    r, g, b = (a[..., i].astype(int) for i in range(3))
    mx, mn = a.max(-1).astype(int), a.min(-1).astype(int)
    return r, g, b, mx, mn, (r + g + b) / 3


def map2_land(a):
    r, g, b, mx, mn, lum = channels(a)
    sea_d = np.sqrt((r - 48) ** 2 + (g - 75) ** 2 + (b - 100) ** 2)
    neutral = (mx - mn < 28) & ((lum < 70) | (lum > 195))
    bluish = (b >= r + 25) & (b >= g + 5)
    return (sea_d > 45) & ~neutral & ~bluish


def map1_land(a):
    r, g, b, mx, mn, lum = channels(a)
    return ((r + g) / 2 > b + 8) & ~((mx - mn < 30) & (lum > 170))


def clean(land, op=1, cl=2):
    land = dilate(erode(land, op), op)
    land = erode(dilate(land, cl), cl)
    return fill_holes(land)


# ───────────────────────────── programme ─────────────────────────────
def main(m1_path, m2_path, out_path):
    a1 = np.asarray(Image.open(m1_path).convert('RGB'))
    a2 = np.asarray(Image.open(m2_path).convert('RGB'))
    H1, W1 = a1.shape[:2]

    land1 = clean(map1_land(a1))
    land2 = clean(map2_land(a2))
    lab1, comps1 = label(land1)
    lab2, comps2 = label(land2)

    def comp_at(lab, comps, x, y):
        i = lab[y, x]
        return next(c for c in comps if c['id'] == i)

    # Recalage carte 2 → carte 1 à partir des boîtes des deux continents.
    n2, s2 = comp_at(lab2, comps2, 500, 700), comp_at(lab2, comps2, 750, 1350)
    n1, s1 = comp_at(lab1, comps1, 450, 150), comp_at(lab1, comps1, 560, 300)

    # Échelle uniforme (préserve les formes de la carte 2) + translations, aux moindres carrés.
    rows, rhs = [], []
    for c2, c1 in ((n2, n1), (s2, s1)):
        for k in range(4):
            v2, v1 = c2['bbox'][k], c1['bbox'][k]
            rows.append([v2, 1, 0] if k % 2 == 0 else [v2, 0, 1])
            rhs.append(v1)
    (scale, tx, ty), *_ = np.linalg.lstsq(np.array(rows, float), np.array(rhs, float), rcond=None)
    sx = sy = scale
    print(f'recalage carte2 vers carte1 : *{sx:.4f}, +({tx:.1f}, {ty:.1f})', file=sys.stderr)

    def w1(p):  # carte 1 → monde
        return (round(p[0] * WORLD_SCALE, 1), round(p[1] * WORLD_SCALE, 1))

    def w2(p):  # carte 2 → monde
        return w1((p[0] * sx + tx, p[1] * sy + ty))

    # Zone couverte par la carte 2, en coordonnées carte 1.
    h2, w2_ = a2.shape[:2]
    cover = (tx, ty, w2_ * sx + tx, h2 * sy + ty)

    def in_cover(c):
        return cover[0] <= c[0] <= cover[2] and cover[1] <= c[1] <= cover[3]

    out = {
        'width': W1 * WORLD_SCALE,
        'height': H1 * WORLD_SCALE,
        'credits': [
            'Map of the Lord of Mysteries World — cartographe 阿憾空城, mise en page SooVouna',
            '诡秘之主世界地图 2.1 — 阙憾空梦, traduction aptop6',
        ],
        'land': [],
        'countries': [],
        'rivers': [],
        'relief': [],
        'anchors': {},
        'ice': [],
        'transform': {'sx': sx, 'tx': tx, 'sy': sy, 'ty': ty, 'scale': WORLD_SCALE},
    }

    def emit_rings(mask, conv, tol, min_area, sigma=1.0):
        rings = []
        for r in marching_squares(mask, sigma):
            s = simplify(r, tol)
            if s and ring_area(s) >= min_area:
                rings.append([conv(p) for p in s])
        return rings

    # --- Terres de la carte 2 (continents Nord, Sud, îles de Sonia et Berserk) ---
    cartouche2 = (0, 1380, 380, h2)
    keep2 = np.zeros_like(land2)
    for c in comps2:
        x0, y0, x1, y1 = c['bbox']
        if x1 <= cartouche2[2] and y0 >= cartouche2[1]:
            continue
        if c['area'] < 6:
            continue
        keep2 |= lab2 == c['id']
    for kind, comp in (('north', n2), ('south', s2)):
        out['land'].append({'kind': kind, 'rings': emit_rings(lab2 == comp['id'], w2, 0.7, 4)})
    islands2 = keep2 & (lab2 != n2['id']) & (lab2 != s2['id'])
    out['land'].append({'kind': 'island', 'rings': emit_rings(islands2, w2, 0.6, 2, sigma=0.8)})

    # --- Terres de la carte 1 hors zone couverte (Terres Abandonnées, Continent Ouest, îles) ---
    cartouche1 = (740, 365, W1, H1)
    west = np.zeros_like(land1)
    forsaken = np.zeros_like(land1)
    other = np.zeros_like(land1)
    r1, g1, b1, _, _, lum1 = channels(a1)
    dark1 = blur((lum1 < 62).astype(float), 1.5) > 0.5   # Continent Ouest (zone inexplorée, sombre)
    for c in comps1:
        x0, y0, x1, y1 = c['bbox']
        if in_cover(c['c']) or c['area'] < 12:
            continue
        if x0 >= cartouche1[0] and y0 >= cartouche1[1]:
            continue
        if y1 < 50 or y0 > 460:  # bandes de banquise
            continue
        m = lab1 == c['id']
        # Étiquettes de texte (jaunes ou rouges) prises pour des îles
        if lum1[m].mean() > 150 or (r1[m] - g1[m]).mean() > 50:
            continue
        if c['area'] > 5000:
            west |= m & dark1
            forsaken |= m & ~dark1
        elif x0 <= 20:
            west |= m
        else:
            other |= m
    west = fill_holes(erode(dilate(west, 1), 1))
    forsaken = fill_holes(dilate(erode(forsaken, 1), 1))
    out['land'].append({'kind': 'forsaken', 'rings': emit_rings(forsaken, w1, 0.5, 2)})
    out['land'].append({'kind': 'west', 'rings': emit_rings(west, w1, 0.5, 2)})
    out['land'].append({'kind': 'island', 'rings': emit_rings(other, w1, 0.4, 1, sigma=0.7)})

    # --- Banquise (carte 1) ---
    r, g, b, mx, mn, lum = channels(a1)
    ice = (lum > 190) & (mx - mn < 40)
    ice[60:455, :] = False
    ice[:, :15] = False
    ice[:, W1 - 15 :] = False
    ice[:9, :] = False
    ice[H1 - 9 :, :] = False
    ice = erode(dilate(ice, 2), 2)
    out['ice'] = emit_rings(ice, w1, 0.6, 20)

    # Grille de la carte 2 (lignes régulières plus sombres) et traits sombres (rivières).
    r, g, b, mx, mn, lum = channels(a2)
    sea2 = ~land2
    dark_sea = (sea2 & (lum < 55)).astype(float)
    gcols = np.where(dark_sea.sum(0) / np.maximum(sea2.sum(0), 1) > 0.5)[0]
    grows = np.where(dark_sea.sum(1) / np.maximum(sea2.sum(1), 1) > 0.5)[0]
    grid2 = np.zeros_like(land2)
    for c in gcols:
        grid2[:, max(0, c - 2) : c + 3] = True
    for rr in grows:
        grid2[max(0, rr - 2) : rr + 3, :] = True
    dark_lines2 = dilate((lum < blur(lum.astype(float), 4) - 28), 1)

    # --- Pays (carte 2, continent Nord) par classification de couleur ---
    seeds = {
        'feysac': [(500, 420), (540, 350), (450, 520), (640, 540), (420, 380), (600, 560)],
        'intis': [(255, 660), (230, 600), (300, 720), (380, 640), (200, 720)],
        'segar': [(280, 800), (260, 790), (300, 810)],
        'masin': [(345, 755), (340, 770), (350, 740)],
        'feynapotter': [(405, 835), (390, 900), (450, 850), (470, 880), (330, 860)],
        'highlands': [(430, 710), (420, 700), (440, 730)],
        'lenburg': [(475, 725), (470, 700), (480, 740)],
        'loen': [(555, 770), (630, 785), (560, 700), (600, 650), (580, 820), (640, 720)],
    }
    lab_cols = []
    names = list(seeds)
    for name in names:
        cols = np.array([a2[y, x] for x, y in seeds[name]], float)
        lab_cols.append(cols)
    north = lab2 == n2['id']
    ys, xs = np.nonzero(north)
    px = a2[ys, xs].astype(float)
    r_, g_, b_ = px[:, 0], px[:, 1], px[:, 2]
    mx_, mn_ = px.max(1), px.min(1)
    neutral = (mx_ - mn_ < 28) & (((r_ + g_ + b_) / 3 < 70) | ((r_ + g_ + b_) / 3 > 195))
    blueish = b_ > r_ + 15
    best = np.full(len(px), -1)
    bestd = np.full(len(px), 1e9)
    for k, cols in enumerate(lab_cols):
        d = np.min(((px[:, None, :] - cols[None, :, :]) ** 2).sum(-1), axis=1)
        upd = d < bestd
        best[upd], bestd[upd] = k, d[upd]
    green_text = (g_ - r_ > 45) & (g_ > 150) & (b_ < 120)
    best[neutral | blueish | green_text] = -1
    cls = np.full(land2.shape, -1, np.int16)
    cls[ys, xs] = best
    cls[grid2 | dark_lines2] = -1
    # Filtre majoritaire itératif pour absorber texte, frontières et rivières.
    for _ in range(6):
        votes = np.zeros((len(names),) + cls.shape, np.int16)
        for k in range(len(names)):
            m = (cls == k).astype(np.int16)
            acc = np.zeros_like(m)
            for dy in range(-2, 3):
                for dx in range(-2, 3):
                    acc += np.roll(np.roll(m, dy, 0), dx, 1)
            votes[k] = acc
        new = votes.argmax(0).astype(np.int16)
        new[votes.max(0) == 0] = -1
        cls = np.where(north, new, -1)
    def propagate():
        # Les zones non attribuées (texte, rivières, grille) prennent la classe voisine.
        for _ in range(400):
            todo = north & (cls < 0)
            if not todo.any():
                break
            for k in range(len(names)):
                grow = dilate(cls == k, 1) & todo
                cls[grow] = k
                todo &= ~grow

    propagate()
    # Chaque pays ne garde que les zones contenant une de ses graines ; le reste est réattribué.
    for k, name in enumerate(names):
        lab_k, comps_k = label(cls == k)
        keep_ids = {lab_k[y, x] for x, y in seeds[name]} - {0}
        cls[(lab_k > 0) & ~np.isin(lab_k, list(keep_ids))] = -1
    propagate()
    hk, fk = names.index('highlands'), names.index('feynapotter')
    out['terrain'] = [{'name': 'Hauts Plateaux Centraux', 'kind': 'highlands',
                       'rings': emit_rings(cls == hk, w2, 0.8, 30, sigma=1.5)}]
    cls[cls == hk] = fk
    for k, name in enumerate(names):
        if k == hk:
            continue
        m = cls == k
        lab_k, comps_k = label(m)
        big = np.zeros_like(m)
        for c in comps_k:
            if c['area'] >= 150:
                big |= lab_k == c['id']
        out['countries'].append({'id': name, 'rings': emit_rings(big, w2, 0.8, 30, sigma=1.2)})

    # --- Rivières (carte 2) : traits sombres bleutés à l'intérieur des terres ---
    raw = map2_land(a2)
    grid = grid2
    inner = erode(north | (lab2 == s2['id']), 3)
    # Trait plus sombre que le terrain alentour, ni noir (texte) ni sur la grille.
    local = blur(np.where(raw, lum, np.nan_to_num(lum)).astype(float), 4)
    black_text = (mx - mn < 30) & (lum < 45)
    river = inner & ~grid & ~black_text & (lum < local - 28) & (b >= r - 5)
    river |= inner & ~raw & ~grid & (b >= r + 10) & (g >= r + 5) & (lum > 25) & (lum < 120)
    lab_r, comps_r = label(dilate(river, 1))
    rv = np.zeros_like(river)
    for c in comps_r:
        x0, y0, x1, y1 = c['bbox']
        ext = max(x1 - x0, y1 - y0)
        if ext >= 18 and c['area'] / ext < 7:  # long et fin : rivière, pas chenal ni lettre
            rv |= lab_r == c['id']
    out['rivers'] = emit_rings(rv, w2, 0.5, 2, sigma=0.6)

    # --- Reliefs manuels et points nommés ---
    conv = {1: w1, 2: w2}
    k = {1: WORLD_SCALE, 2: WORLD_SCALE * sx}
    out['relief'] = [
        {'name': m['name'], 'kind': m['kind'], 'pts': [conv[m['src']](p) for p in m['pts']],
         **({'r': round(m['r'] * k[m['src']], 1)} if 'r' in m else {})}
        for m in MOUNTAINS
    ]
    out['anchors'] = {name: conv[src](p) for src, pts in ANCHORS.items() for name, p in pts.items()}

    with open(out_path, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
    print(
        f"ecrit {out_path} : {sum(len(l['rings']) for l in out['land'])} contours de terres, "
        f"{len(out['countries'])} pays, {len(out['rivers'])} rivieres",
        file=sys.stderr,
    )


if __name__ == '__main__':
    main(*sys.argv[1:4])
