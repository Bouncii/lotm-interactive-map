"""
Trace la géométrie du monde à partir de deux cartes de référence de fans :

  - la carte détaillée « Map of the Mysterious Planet World » (cartographe : 阿憾空城,
    4950 × 2542 px) : fleuves, Terres Abandonnées des Dieux, Continent Ouest, banquise
    et îles hors des continents centraux ;
  - « 诡秘之主世界地图 2.1 » (auteur : 阙憾空梦, traduction : aptop6) : forme des
    continents Nord et Sud, de leurs îles et de leurs pays.

Usage (nécessite Python 3, numpy et Pillow) :

  python -I scripts/trace-reference.py <map.png> <Map_of_World_2.1_translated.webp> scripts/data/world-geometry.json

Les images ne sont pas versionnées. Seule la géométrie extraite l'est, et le
générateur SVG (scripts/generate-map.mjs) la lit.

Principe :
  - masque terre/mer par couleur, ouverture et fermeture morphologiques, bouchage des trous ;
  - recalage de la carte détaillée sur le monde : similitude pour les terres lointaines,
    spline à plaques minces (villes communes + points extrêmes) pour les fleuves des
    continents centraux, dont les proportions diffèrent d'une carte à l'autre ;
  - contours par marching squares sur un masque flouté, puis simplification
    Douglas-Peucker ;
  - pays de la carte 2 par classification de couleur (avec graines par pays) ;
  - fleuves : traits bleus des terres de la carte détaillée, squelettisés en polylignes ;
  - relief et points nommés : coordonnées saisies à la main (en tête de fichier).

Le repère du monde (5000 × 2570) est celui d'une ancienne carte de référence à
l'échelle WORLD_SCALE ; les coordonnées « src 1 » ci-dessous s'y rapportent.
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


# Villes repérées sur la carte détaillée (pixels pleine résolution), mêmes noms que ANCHORS[2].
# Elles servent de points de contrôle pour déformer les fleuves de la carte détaillée sur les
# continents de la carte 2, qui n'ont pas les mêmes proportions. Bayman est écarté : les deux
# cartes ne le placent pas au même endroit par rapport à Trier.
DETAIL_ANCHORS = {
    'north': {
        'trier': (2157, 697), 'elena': (2156, 768), 'feynapotter-city': (2325, 828), 'seville': (2373, 902),
        'conant': (2505, 849), 'constant': (2562, 652), 'tingen': (2653, 675), 'stoen': (2702, 657),
        'enmat': (2737, 683), 'backlund': (2683, 741), 'pritz': (2695, 758), 'holy-cathedral': (2659, 613),
        'st-millom': (2450, 503), 'indaw': (2489, 518), 'rolls': (2760, 562), 'eskelson': (2478, 951),
    },
    'south': {
        'behrens': (2715, 1237), 'kolain': (2906, 1227), 'ttniks': (2943, 1251), 'cookawa': (2668, 1290),
        'caesar': (2772, 1298), 'alethe': (3066, 1281),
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


# ───────────────────────────── squelette et polylignes ─────────────────────────────
def thin(mask):
    """Squelette d'un masque (Zhang-Suen), vectorisé."""
    img = np.pad(mask, 1).astype(np.uint8)
    while True:
        changed = False
        for step in (0, 1):
            p = img
            n = [np.roll(np.roll(p, dy, 0), dx, 1) for dy, dx in
                 ((1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1), (0, 1), (1, 1))]
            # voisins P2..P9 dans l'ordre horaire à partir du nord
            P2, P3, P4, P5, P6, P7, P8, P9 = n
            B = sum(n)
            seq = [P2, P3, P4, P5, P6, P7, P8, P9, P2]
            A = sum(((seq[k] == 0) & (seq[k + 1] == 1)).astype(np.uint8) for k in range(8))
            if step == 0:
                c = (P2 * P4 * P6 == 0) & (P4 * P6 * P8 == 0)
            else:
                c = (P2 * P4 * P8 == 0) & (P2 * P6 * P8 == 0)
            rm = (p == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
            if rm.any():
                img = img.copy()
                img[rm] = 0
                changed = True
        if not changed:
            return img[1:-1, 1:-1].astype(bool)


def trace_lines(skel):
    """Découpe un squelette en polylignes (liste de [(x, y), ...]) entre extrémités et embranchements."""
    ys, xs = np.nonzero(skel)
    pix = set(zip(xs.tolist(), ys.tolist()))
    nb = {}
    for x, y in pix:
        # Connexité mixte : une liaison diagonale n'existe que si aucun voisin direct ne relie déjà
        # les deux pixels ; sinon chaque marche d'escalier compterait comme un embranchement.
        ortho = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in pix]
        diag = [(x + dx, y + dy) for dx, dy in ((1, 1), (1, -1), (-1, 1), (-1, -1))
                if (x + dx, y + dy) in pix and (x + dx, y) not in pix and (x, y + dy) not in pix]
        nb[(x, y)] = ortho + diag
    nodes = {q for q, n in nb.items() if len(n) != 2}
    seen_edges = set()
    lines = []

    def walk(start, first):
        line = [start, first]
        prev, cur = start, first
        seen_edges.add((start, first))
        seen_edges.add((first, start))
        while cur not in nodes:
            nxt = [n for n in nb[cur] if n != prev and (cur, n) not in seen_edges]
            if not nxt:
                break
            prev, cur = cur, nxt[0]
            seen_edges.add((prev, cur))
            seen_edges.add((cur, prev))
            line.append(cur)
            if cur == start:
                break
        return line

    for q in nodes:
        for n in nb[q]:
            if (q, n) not in seen_edges:
                lines.append(walk(q, n))
    # boucles sans nœud
    for q in pix:
        for n in nb[q]:
            if (q, n) not in seen_edges:
                lines.append(walk(q, n))
    return lines


def simplify_line(p, tol):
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
        return simplify_line(p[: idx + 1], tol)[:-1] + simplify_line(p[idx:], tol)
    return [p[0], p[-1]]


def line_length(p):
    return sum(((p[k][0] - p[k - 1][0]) ** 2 + (p[k][1] - p[k - 1][1]) ** 2) ** 0.5 for k in range(1, len(p)))


def tps_fit(src, dst, smooth=2e4):
    """Spline à plaques minces src → dst (tableaux n×2). Retourne une fonction (x, y) → (x', y')."""
    src, dst = np.asarray(src, float), np.asarray(dst, float)
    n = len(src)

    def U(r2):
        with np.errstate(divide='ignore', invalid='ignore'):
            return np.where(r2 > 0, r2 * np.log(r2) / 2, 0.0)

    K = U(((src[:, None, :] - src[None, :, :]) ** 2).sum(-1)) + smooth * np.eye(n)
    P = np.hstack([np.ones((n, 1)), src])
    L = np.zeros((n + 3, n + 3))
    L[:n, :n], L[:n, n:], L[n:, :n] = K, P, P.T
    coef = np.linalg.solve(L, np.vstack([dst, np.zeros((3, 2))]))
    w, a = coef[:n], coef[n:]

    def f(x, y):
        u = U((x - src[:, 0]) ** 2 + (y - src[:, 1]) ** 2)
        return tuple(a[0] + a[1] * x + a[2] * y + u @ w)

    return f


def extremes(mask, k=1):
    """Points extrêmes (ouest, est, nord, sud) d'un masque, en pixels × k."""
    ys, xs = np.nonzero(mask)
    pts = []
    for sel in (xs == xs.min(), xs == xs.max(), ys == ys.min(), ys == ys.max()):
        pts.append((xs[sel].mean() * k, ys[sel].mean() * k))
    return pts


def fit_box(src, dst):
    """Transformation alignant exactement une boîte sur une autre : (sx, sy, tx, ty)."""
    sx = (dst[2] - dst[0]) / (src[2] - src[0])
    sy = (dst[3] - dst[1]) / (src[3] - src[1])
    return sx, sy, dst[0] - src[0] * sx, dst[1] - src[1] * sy


def fit_similarity(pairs):
    """Échelle uniforme + translation aux moindres carrés, à partir de paires de boîtes (src, dst)."""
    rows, rhs = [], []
    for src, dst in pairs:
        for k in range(4):
            rows.append([src[k], 1, 0] if k % 2 == 0 else [src[k], 0, 1])
            rhs.append(dst[k])
    (scale, tx, ty), *_ = np.linalg.lstsq(np.array(rows, float), np.array(rhs, float), rcond=None)
    return scale, tx, ty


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


def detail_masks(a):
    """Carte détaillée : terres colorées (hors textes, étoiles, lignes), zones blanches, fleuves."""
    r, g, b, mx, mn, lum = channels(a)
    bluish = (b > r + 20) & (b >= g)                      # mer, textes de mer, fleuves
    white = (lum > 205) & (mx - mn < 40)                   # banquise, Continent Ouest, neige
    dark = (lum < 80) & (mx - mn < 20)                     # textes noirs, cadre (gris neutres seulement)
    red = (r > g + 70) & (r > 140)                          # étoiles, points de villes
    yellow = (r > 190) & (g > 175) & (b < 120)              # noms de villes en jaune
    colored = ~bluish & ~white & ~dark & ~red & ~yellow
    # Fleuves : nettement plus bleus que rouges et verts. Sur les terres (verts, bruns), même un pixel
    # de bord mélangé ressort ; à ne chercher que sur les terres, car la mer passe aussi ce test.
    sea = (np.abs(r - 65) < 14) & (np.abs(g - 87) < 14) & (np.abs(b - 118) < 16)
    # Loin de la mer : les pixels de côte (mélange terre/mer) passeraient aussi le test. La mer est
    # d'abord ouverte (érosion puis dilatation) pour ne pas garder les bords fins des fleuves eux-mêmes.
    river = (b - (r + g) / 2 > 18) & (lum < 170) & ~dilate(dilate(erode(sea, 2), 2), 3)
    return colored, white, river


def clean(land, op=1, cl=2):
    land = dilate(erode(land, op), op)
    land = erode(dilate(land, cl), cl)
    return fill_holes(land)


# ───────────────────────────── programme ─────────────────────────────
# Recalage de la carte 2 dans le repère du monde (= ancienne carte 1 × WORLD_SCALE), conservé
# tel quel pour que les coordonnées des lieux (src/data) ne bougent pas.
MAP2_TO_MAP1 = (0.2610765579003611, 368.11990264939203, -34.61372288439998)
WORLD_W, WORLD_H = 1000 * WORLD_SCALE, 514 * WORLD_SCALE
# Carte détaillée : cadre intérieur, et lignes séparant la banquise du reste (pixels pleine résolution).
DETAIL_FRAME = (70, 70, 4880, 2472)
DETAIL_ICE_ROWS = (265, 2190)
DETAIL_HALF = 2  # les terres sont analysées à demi-résolution
DETAIL_CARTOUCHE = (3700, 1760, 4850, 2180)
# Les Terres Abandonnées dans le repère du monde (tracé initial). La carte détaillée est une version
# haute résolution de cette carte : elle y est recalée par une similitude sur cette boîte.
FORSAKEN_WORLD_BBOX = (3558, 284, 4872, 1464)


def main(md_path, m2_path, out_path):
    imd = Image.open(md_path).convert('RGB')
    ad_full = np.asarray(imd)
    ad = np.asarray(imd.reduce(DETAIL_HALF))
    a2 = np.asarray(Image.open(m2_path).convert('RGB'))
    h2, w2_ = a2.shape[:2]

    # --- Carte 2 ---
    land2 = clean(map2_land(a2))
    lab2, comps2 = label(land2)

    def comp_at(lab, comps, x, y):
        i = lab[y, x]
        return next(c for c in comps if c['id'] == i)

    n2, s2 = comp_at(lab2, comps2, 500, 700), comp_at(lab2, comps2, 750, 1350)
    sx, tx, ty = MAP2_TO_MAP1
    sy = sx

    def w1(p):  # ancienne carte 1 → monde (points nommés et reliefs placés à la main)
        return (round(p[0] * WORLD_SCALE, 1), round(p[1] * WORLD_SCALE, 1))

    def w2(p):  # carte 2 → monde
        return w1((p[0] * sx + tx, p[1] * sy + ty))

    def box_w2(bb):
        (x0, y0), (x1, y1) = w2(bb[:2]), w2(bb[2:])
        return (x0, y0, x1, y1)

    # Zone couverte par la carte 2, dans le repère du monde.
    cover = box_w2((0, 0, w2_, h2))

    def in_cover(c):
        return cover[0] <= c[0] <= cover[2] and cover[1] <= c[1] <= cover[3]

    # --- Carte détaillée : masques à demi-résolution ---
    colored, white, _ = detail_masks(ad)
    fx0, fy0, fx1, fy1 = (v // DETAIL_HALF for v in DETAIL_FRAME)
    inside = np.zeros(colored.shape, bool)
    inside[fy0:fy1, fx0:fx1] = True
    landd = clean(colored & inside, op=1, cl=1)
    # Pictogrammes rouges (triangle de l'Île Primitive, points de villes) : terre s'ils sont
    # surtout entourés de terre. Ceux posés en pleine mer (étoile de l'entrée de l'Abysse)
    # restent exclus, pour ne pas inventer d'îles.
    r_, g_, _, _, _, _ = channels(ad)
    labr, compsr = label((r_ > g_ + 70) & (r_ > 140) & inside)
    for c in compsr:
        x0_, y0_, x1_, y1_ = c['bbox']
        x0_, y0_ = max(x0_ - 3, 0), max(y0_ - 3, 0)
        sub = labr[y0_ : y1_ + 4, x0_ : x1_ + 4] == c['id']
        ring = dilate(sub, 2) & ~sub
        if landd[y0_ : y1_ + 4, x0_ : x1_ + 4][ring].mean() >= 0.5:
            landd[y0_ : y1_ + 4, x0_ : x1_ + 4] |= sub
    labd, compsd = label(landd)

    def detail_comp(x, y):  # coordonnées pleine résolution
        return comp_at(labd, compsd, x // DETAIL_HALF, y // DETAIL_HALF)

    nd, sd, fd = detail_comp(2210, 480), detail_comp(2786, 1537), detail_comp(4131, 961)

    def full_bbox(c):
        return tuple(v * DETAIL_HALF for v in c['bbox'])

    # Recalage carte détaillée → monde :
    #  - 'outer' (Terres Abandonnées, îles du large, banquise) : similitude sur les Terres Abandonnées ;
    #  - 'north' / 'south' (fleuves) : boîte du continent alignée sur celle de la carte 2, car les deux
    #    cartes ne dessinent pas les continents aux mêmes proportions.
    sc, a_, b_ = fit_similarity([(full_bbox(fd), FORSAKEN_WORLD_BBOX)])
    fits = {
        'outer': (sc, sc, a_, b_),
        'north': fit_box(full_bbox(nd), box_w2(n2['bbox'])),
        'south': fit_box(full_bbox(sd), box_w2(s2['bbox'])),
    }
    for k, (fx, fy, a_, b_) in fits.items():
        print(f'recalage carte detaillee ({k}) : x*{fx:.4f} y*{fy:.4f} +({a_:.1f}, {b_:.1f})', file=sys.stderr)

    # Déformation des fleuves : villes communes + points extrêmes de chaque continent.
    warps = {}
    for name, cd, c2 in (('north', nd, n2), ('south', sd, s2)):
        pairs = [(xy, ANCHORS[2][k]) for k, xy in DETAIL_ANCHORS[name].items()]
        pairs += list(zip(extremes(labd == cd['id'], DETAIL_HALF), extremes(lab2 == c2['id'])))
        warps[name] = tps_fit([p for p, _ in pairs], [q for _, q in pairs])

    def wd(p, fit='outer', k=1):  # carte détaillée (pixels à l'échelle 1/k) → monde
        fx, fy, a_, b_ = fits[fit]
        return (round(p[0] * k * fx + a_, 1), round(p[1] * k * fy + b_, 1))

    out = {
        'width': WORLD_W,
        'height': WORLD_H,
        'credits': [
            'Map of the Mysterious Planet World — cartographe 阿憾空城',
            '诡秘之主世界地图 2.1 — 阙憾空梦, traduction aptop6',
        ],
        'land': [],
        'countries': [],
        'rivers': [],
        'relief': [],
        'anchors': {},
        'ice': [],
        'transform': {'map2': {'s': sx, 'tx': tx, 'ty': ty, 'scale': WORLD_SCALE},
                      'detail': {k: list(v) for k, v in fits.items()}},
    }

    def emit_rings(mask, conv, tol, min_area, sigma=1.0):
        rings = []
        for r in marching_squares(mask, sigma):
            s = simplify(r, tol)
            if s and ring_area(s) >= min_area:
                rings.append([conv(p) for p in s])
        return rings

    half = lambda p: wd(p, 'outer', DETAIL_HALF)

    # --- Terres de la carte 2 : continents Nord et Sud, îles de leurs mers ---
    cartouche2 = (0, 1380, 380, h2)
    compass2 = (960, 30, 1160, 220)
    keep2 = np.zeros_like(land2)
    for c in comps2:
        x0, y0, x1, y1 = c['bbox']
        if x1 <= cartouche2[2] and y0 >= cartouche2[1]:
            continue
        if x0 >= compass2[0] and x1 <= compass2[2] and y0 >= compass2[1] and y1 <= compass2[3]:
            continue
        if c['area'] < 6:
            continue
        keep2 |= lab2 == c['id']
    for kind, comp in (('north', n2), ('south', s2)):
        out['land'].append({'kind': kind, 'rings': emit_rings(lab2 == comp['id'], w2, 0.7, 4)})
    islands2 = keep2 & (lab2 != n2['id']) & (lab2 != s2['id'])
    out['land'].append({'kind': 'island', 'rings': emit_rings(islands2, w2, 0.6, 2, sigma=0.8)})

    # --- Carte détaillée hors zone couverte : Terres Abandonnées des Dieux et îles ---
    out['land'].append({'kind': 'forsaken', 'rings': emit_rings(labd == fd['id'], half, 0.6, 4)})
    # Zones blanches : Continent Ouest (inexploré, aux deux bords de la carte) et banquise.
    iy0, iy1 = (v // DETAIL_HALF for v in DETAIL_ICE_ROWS)
    rows = np.arange(white.shape[0])[:, None]
    cols = np.arange(white.shape[1])[None, :]
    wmask = white & inside
    west = wmask & (rows > iy0) & (rows < iy1) & ((cols < 2500 // DETAIL_HALF) | (cols > 4600 // DETAIL_HALF))
    k0, k1, k2, k3 = (v // DETAIL_HALF for v in DETAIL_CARTOUCHE)
    west[k1:k3, k0:k2] = False  # le parchemin du cartouche est clair, lui aussi
    west = clean(west, op=2, cl=2)
    labw, compsw = label(west)
    west = np.isin(labw, [c['id'] for c in compsw if c['area'] > 2000])
    west = fill_holes(west)  # le texte « (Unknown Area) » posé dessus n'est pas une île
    others = np.zeros_like(landd)
    for c in compsd:
        if c['id'] in (nd['id'], sd['id'], fd['id']) or c['area'] < 8:
            continue
        cx0, cy0, cx1, cy1 = full_bbox(c)
        k0, k1, k2, k3 = DETAIL_CARTOUCHE
        if cx0 >= k0 and cy0 >= k1 and cx1 <= k2 and cy1 <= k3:
            continue
        if in_cover(half(c['c'])):
            continue
        if west[labd == c['id']].mean() > 0.5:
            continue
        others |= labd == c['id']
    # Les pictogrammes posés sur une île (triangle rouge de l'Île Primitive…) y laissent un trou.
    others = fill_holes(others)
    out['land'].append({'kind': 'island', 'rings': emit_rings(others, half, 0.5, 2, sigma=0.8)})

    out['land'].append({'kind': 'west', 'rings': emit_rings(west, half, 0.6, 4)})
    ice = wmask & ((rows <= iy0) | (rows >= iy1))
    ice = clean(ice, op=1, cl=2)
    out['ice'] = emit_rings(ice, half, 0.6, 20)

    # --- Pays (carte 2, continent Nord) par classification de couleur ---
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

    # --- Fleuves (carte détaillée, pleine résolution) : traits bleus réduits à leur ligne centrale ---
    _, _, river = detail_masks(ad_full)
    # Terres refermées largement : un fleuve qui se jette dans la mer ouvre un chenal dans le masque.
    on_land = fill_holes(erode(dilate(landd, 3), 3))
    on_land = np.repeat(np.repeat(on_land, DETAIL_HALF, 0), DETAIL_HALF, 1)
    river &= on_land[: river.shape[0], : river.shape[1]]
    river = dilate(river, 3)  # referme les coupures (bords adoucis, textes posés sur le fleuve)
    skel = thin(river)
    which = {nd['id']: 'north', sd['id']: 'south'}
    # Extrémités proches de la mer = embouchures, raccourcies par le filtrage des côtes : on les
    # prolonge dans leur direction, le générateur découpe ensuite les fleuves au trait de côte.
    near_sea = dilate(~landd, 10 // DETAIL_HALF)

    def extend(pts, at_end):
        a, b = (pts[-1], pts[-4 if len(pts) > 3 else 0]) if at_end else (pts[0], pts[min(3, len(pts) - 1)])
        dx, dy = a[0] - b[0], a[1] - b[1]
        n = (dx * dx + dy * dy) ** 0.5
        if n == 0 or not near_sea[int(a[1]) // DETAIL_HALF, int(a[0]) // DETAIL_HALF]:
            return pts
        tip = (a[0] + dx / n * 30, a[1] + dy / n * 30)
        return pts + [tip] if at_end else [tip] + pts

    lines = []
    for line in trace_lines(skel):
        if line_length(line) < 30:
            continue
        mx_, my_ = line[len(line) // 2]
        fit = which.get(labd[my_ // DETAIL_HALF, mx_ // DETAIL_HALF], 'outer')
        simple = extend(extend(simplify_line(line, 1.2), False), True)
        if fit in warps:
            lines.append([w2(warps[fit](*p)) for p in simple])
        else:
            lines.append([wd(p, fit) for p in simple])
    out['rivers'] = lines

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
        f"{len(out['countries'])} pays, {len(out['rivers'])} troncons de fleuves",
        file=sys.stderr,
    )


if __name__ == '__main__':
    main(*sys.argv[1:4])
