"""
Trace la géométrie du monde à partir de deux cartes de référence de fans :

  - la carte détaillée « Map of the Mysterious Planet World » (cartographe : 阿憾空城,
    4950 × 2542 px) : Terres Abandonnées des Dieux, Continent Ouest, banquise
    et îles hors des continents centraux ;
  - « 诡秘之主世界地图 2.1 » (auteur : 阙憾空梦, traduction : aptop6) : forme des
    continents Nord et Sud, de leurs îles, de leurs pays et de leurs fleuves.

Usage (nécessite Python 3, numpy et Pillow) :

  python -I scripts/trace-reference.py <map.png> <Map_of_World_2.1_translated.webp> scripts/data/world-geometry.json

Les images ne sont pas versionnées. Seule la géométrie extraite l'est, et le
générateur SVG (scripts/generate-map.mjs) la lit.

Principe :
  - masque terre/mer par couleur, ouverture et fermeture morphologiques, bouchage des trous ;
  - recalage de la carte détaillée sur le monde : similitude sur les Terres Abandonnées ;
  - contours par marching squares sur un masque flouté, puis simplification
    Douglas-Peucker ;
  - pays de la carte 2 par classification de couleur (avec graines par pays) ;
  - fleuves de la carte 2 : plus court chemin sur les pixels d'eau entre des points de
    passage relevés à la main (RIVERS) ;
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

# Reliefs placés à la main, d'après les crêtes enneigées de la carte 1, les chaînes nommées de la
# carte 2 et les descriptions du wiki LotM. 'src' indique la carte des coordonnées ; 'main' (facultatif)
# est l'indice du point de 'pts' où se dresse le sommet principal, dessiné plus haut ; 'size' (facultatif)
# réduit ou agrandit les montagnes de la chaîne.
MOUNTAINS = [
    # « Antares » dans le roman (ancienne « Crête du Nord ») ; « Antal » sur la carte 2.
    {'name': 'Monts Antares', 'kind': 'range', 'src': 2, 'pts': [(270, 480), (292, 458), (318, 437), (346, 414)]},
    # Frontière entre le Loen et l'Intis, depuis la côte sud du Midseashire (où se dressait la capitale
    # du premier Empire de Salomon) ; sommet principal de six mille mètres, au sud.
    {'name': 'Monts Hornacis', 'kind': 'range', 'src': 2, 'main': 3,
     'pts': [(456, 628), (458, 641), (459, 657), (461, 670), (467, 686)]},
    # Comté de l'Hiver, frontière entre le Loen et le Feysac.
    {'name': "Chaîne d'Amantha", 'kind': 'range', 'src': 2, 'pts': [(552, 578), (575, 582), (600, 588), (630, 598)]},
    {'name': 'Mont Vark', 'kind': 'range', 'src': 2, 'pts': [(598, 625), (622, 626), (648, 628)]},
    # Mirminsk : au nord-ouest, d'où descend la Tussock (ses sources sont dans HAND_RIVERS).
    {'name': 'Monts Mirminsk', 'kind': 'range', 'src': 2, 'size': 0.6, 'pts': [(522, 639), (533, 634), (543, 631)]},
    # Pyraez (« Dariège » pour les gens du pays) : frontière entre l'Intis (province de Riston) et le Feynapotter.
    {'name': 'Monts Pyraez', 'kind': 'range', 'src': 2, 'pts': [(386, 732), (395, 718), (406, 704), (418, 690)]},
    {'name': 'Île de Sonia', 'kind': 'range', 'src': 2, 'pts': [(768, 503), (788, 514), (808, 528)]},
    # Île de la Montagne Bleue, où se trouve Bayam.
    {'name': 'Montagne Bleue', 'kind': 'range', 'src': 2, 'size': 0.5, 'pts': [(858, 900), (862, 902), (866, 903)]},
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


# Fleuves de la carte 2 : points de passage relevés à la main (pixels de la carte 2), de la
# source vers l'aval. Entre deux points, le tracé suit le trait du fleuve sur l'image (plus court
# chemin sur les pixels sombres ou couleur d'eau).
RIVERS = {
    # Empire de Feysac : deux bras descendus de la chaîne d'Antal, puis le long de la frontière
    # avec l'Intis jusqu'au golfe de Midseashire (trait sombre fin sur la carte 2)
    'feysac': [(332, 436), (330, 447), (327, 452), (331, 459), (335, 472), (330, 478), (328, 490),
               (340, 495), (352, 512), (360, 530), (366, 542), (370, 555), (390, 559)],
    'feysac-centre': [(301, 442), (310, 447), (314, 460), (321, 465), (332, 466)],
    'feysac-ouest': [(285, 465), (295, 479), (310, 485), (318, 492), (328, 490)],
    # République d'Intis
    'srenzo': [(372, 619), (365, 626), (350, 630), (347, 650), (340, 672), (331, 692)],
    'srenzo-ouest': [(334, 624), (350, 630)],
    'srenzo-est': [(382, 622), (365, 626)],
    'hornacis': [(455, 680), (440, 671), (420, 664), (402, 661), (390, 670), (375, 685), (355, 692), (335, 694)],
    'ryan': [(330, 695), (322, 715), (310, 737), (298, 749), (285, 750), (278, 743), (274, 748),
             (277, 756), (275, 770), (262, 777), (254, 784)],
    # Royaume de Loen : la Khoy descend des monts Vark jusqu'à Tingen, puis la Tussock jusqu'à la mer
    'khoy': [(608, 628), (613, 646), (610, 660), (604, 674), (600, 688)],
    'khoy-est': [(621, 628), (617, 637), (613, 646)],
    'awwa': [(543, 646), (553, 659), (561, 669), (570, 677), (581, 683), (596, 687)],
    'tussock': [(600, 688), (604, 703), (607, 714), (613, 729), (619, 737), (624, 743), (633, 749)],
    'stratford': [(588, 730), (600, 737), (612, 742), (622, 744)],
    # Continent Sud : de la baie de Caesar à la Vallée de Paz, jusqu'au lac des Hautes Terres
    'paz': [(742, 1172), (764, 1190), (780, 1210), (790, 1222), (782, 1232), (792, 1250), (786, 1256),
            (776, 1242), (762, 1232), (742, 1228), (730, 1240), (710, 1252), (688, 1263), (673, 1284),
            (660, 1283), (657, 1290), (645, 1300), (633, 1298), (630, 1290)],
}


# Cours d'eau dessinés à la main, absents des cartes de référence, en coordonnées du monde (x, y) :
# lissés mais pas suivis sur l'image, et dessinés plus fins que les fleuves. Sources de la Tussock : ruisseaux descendus des monts Mirminsk,
# qui rejoignent le cours principal ('awwa' dans RIVERS) en amont de Tingen.
HAND_RIVERS = {
    'tussock-ouest': [(2519, 663), (2526, 668), (2533, 670), (2540, 675), (2547, 680), (2553, 682), (2558, 686)],
    'tussock-nord': [(2554, 659), (2557, 664), (2555, 669), (2551, 673)],
    'tussock-est': [(2577, 666), (2581, 673), (2579, 681), (2583, 689), (2581, 698), (2585, 706), (2586, 713)],
    'tussock-sud': [(2528, 688), (2536, 692), (2545, 697), (2553, 699), (2562, 703), (2571, 706)],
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


def follow_river(a, waypoints, margin=12):
    """Tracé d'un fleuve de la carte 2 : plus court chemin (8-connexe) d'un point de passage au
    suivant, où les pixels sombres ou couleur d'eau coûtent peu. Les lignes du quadrillage,
    sombres elles aussi, sont pénalisées pour que le tracé ne les longe pas."""
    import heapq

    r, g, b, mx, mn, lum = channels(a)
    water = np.sqrt((r - 50) ** 2 + (g - 75) ** 2 + (b - 105) ** 2)
    river_like = np.maximum(np.clip((110 - lum) / 60, 0, 1), np.clip(1 - water / 60, 0, 1))
    river_like *= b >= r - 15  # exclut les textes rouges et orangés
    cost = 1 + 30 * (1 - river_like)
    for axis in (0, 1):
        for i in np.nonzero((lum < 60).mean(axis) > 0.5)[0]:
            sl = (slice(None), slice(max(i - 1, 0), i + 2)) if axis == 0 else (slice(max(i - 1, 0), i + 2), slice(None))
            cost[sl] += 8

    path = []
    for (x0, y0), (x1, y1) in zip(waypoints, waypoints[1:]):
        bx0, by0 = max(min(x0, x1) - margin, 0), max(min(y0, y1) - margin, 0)
        bx1, by1 = min(max(x0, x1) + margin + 1, a.shape[1]), min(max(y0, y1) + margin + 1, a.shape[0])
        c = cost[by0:by1, bx0:bx1]
        h, w = c.shape
        start, goal = (y0 - by0, x0 - bx0), (y1 - by0, x1 - bx0)
        dist = np.full((h, w), np.inf)
        prev = {}
        dist[start] = 0
        heap = [(0.0, start)]
        while heap:
            d, (y, x) = heapq.heappop(heap)
            if (y, x) == goal:
                break
            if d > dist[y, x]:
                continue
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    ny, nx = y + dy, x + dx
                    if (dy or dx) and 0 <= ny < h and 0 <= nx < w:
                        nd = d + c[ny, nx] * (1.4142 if dy and dx else 1)
                        if nd < dist[ny, nx]:
                            dist[ny, nx] = nd
                            prev[(ny, nx)] = (y, x)
                            heapq.heappush(heap, (nd, (ny, nx)))
        seg, node = [], goal
        while node != start:
            seg.append((node[1] + bx0, node[0] + by0))
            node = prev[node]
        seg.append((x0, y0))
        seg.reverse()
        path += seg if not path else seg[1:]
    return path


def chaikin(p, n=2):
    """Lissage de Chaikin (extrémités conservées), pour effacer l'escalier des pixels."""
    for _ in range(n):
        q = [p[0]]
        for (x0, y0), (x1, y1) in zip(p, p[1:]):
            q += [(0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1), (0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1)]
        p = q + [p[-1]]
    return p


def meander(p, amp=1.0, parts=2):
    """Ajoute des méandres réguliers à une ligne tracée à la main : chaque segment est recoupé,
    et ses points intermédiaires décalés alternativement de part et d'autre (amplitude en px)."""
    out = [p[0]]
    k = 0
    for (x0, y0), (x1, y1) in zip(p, p[1:]):
        dx, dy = x1 - x0, y1 - y0
        n = (dx * dx + dy * dy) ** 0.5 or 1
        for i in range(1, parts):
            t = i / parts
            k += 1
            off = amp * (1 if k % 2 else -1)
            out.append((x0 + dx * t - dy / n * off, y0 + dy * t + dx / n * off))
        out.append((x1, y1))
    return out


def detail_masks(a):
    """Carte détaillée : terres colorées (hors textes, étoiles, lignes) et zones blanches."""
    r, g, b, mx, mn, lum = channels(a)
    bluish = (b > r + 20) & (b >= g)                      # mer, textes de mer, fleuves
    white = (lum > 205) & (mx - mn < 40)                   # banquise, Continent Ouest, neige
    dark = (lum < 80) & (mx - mn < 20)                     # textes noirs, cadre (gris neutres seulement)
    red = (r > g + 70) & (r > 140)                          # étoiles, points de villes
    yellow = (r > 190) & (g > 175) & (b < 120)              # noms de villes en jaune
    colored = ~bluish & ~white & ~dark & ~red & ~yellow
    return colored, white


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
# Îles de la carte détaillée situées dans l'emprise de la carte 2 mais que celle-ci ne dessine pas
# (boîtes en pixels pleine résolution) : Île de La Cha et ses voisines, au bord ouest.
DETAIL_EXTRA_ISLANDS = [(1790, 1250, 1930, 1370)]
# Les Terres Abandonnées dans le repère du monde (tracé initial). La carte détaillée est une version
# haute résolution de cette carte : elle y est recalée par une similitude sur cette boîte.
FORSAKEN_WORLD_BBOX = (3558, 284, 4872, 1464)


def main(md_path, m2_path, out_path):
    imd = Image.open(md_path).convert('RGB')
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
    colored, white = detail_masks(ad)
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

    # Recalage carte détaillée → monde (Terres Abandonnées, îles du large, banquise) :
    # similitude sur la boîte des Terres Abandonnées.
    sc, a_, b_ = fit_similarity([(full_bbox(fd), FORSAKEN_WORLD_BBOX)])
    print(f'recalage carte detaillee : x/y*{sc:.4f} +({a_:.1f}, {b_:.1f})', file=sys.stderr)

    def wd(p, k=1):  # carte détaillée (pixels à l'échelle 1/k) → monde
        return (round(p[0] * k * sc + a_, 1), round(p[1] * k * sc + b_, 1))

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
                      'detail': {'s': sc, 'tx': a_, 'ty': b_}},
    }

    def emit_rings(mask, conv, tol, min_area, sigma=1.0):
        rings = []
        for r in marching_squares(mask, sigma):
            s = simplify(r, tol)
            if s and ring_area(s) >= min_area:
                rings.append([conv(p) for p in s])
        return rings

    half = lambda p: wd(p, DETAIL_HALF)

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
        cx, cy = c['c'][0] * DETAIL_HALF, c['c'][1] * DETAIL_HALF
        extra = any(e0 <= cx <= e2 and e1 <= cy <= e3 for e0, e1, e2, e3 in DETAIL_EXTRA_ISLANDS)
        if in_cover(half(c['c'])) and not extra:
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
    # La langue de Feysac qui passe sous la chaîne d'Amantha, entre Amantha et Vark,
    # jusqu'à la Holy Cathedral : rattachée à Loen.
    yy, xx = np.mgrid[0 : cls.shape[0], 0 : cls.shape[1]]
    tongue = (xx >= 555) & (xx < 626) & (yy >= 590) & (yy <= 630)
    cls[tongue & (cls == names.index('feysac'))] = names.index('loen')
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

    # --- Fleuves (carte 2) : suivis sur l'image entre les points de passage de RIVERS ---
    out['rivers'] = [[w2(p) for p in chaikin(simplify_line(follow_river(a2, pts), 0.6))] for pts in RIVERS.values()]
    out['streams'] = [[(round(x, 1), round(y, 1)) for x, y in chaikin(meander(pts), 3)] for pts in HAND_RIVERS.values()]

    # --- Reliefs manuels et points nommés ---
    conv = {1: w1, 2: w2}
    k = {1: WORLD_SCALE, 2: WORLD_SCALE * sx}
    out['relief'] = [
        {'name': m['name'], 'kind': m['kind'], 'pts': [conv[m['src']](p) for p in m['pts']],
         **({'r': round(m['r'] * k[m['src']], 1)} if 'r' in m else {}),
         **({'main': m['main']} if 'main' in m else {}),
         **({'size': m['size']} if 'size' in m else {})}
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
