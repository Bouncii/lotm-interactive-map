"""Contours vectoriels de masques raster, partagés par les scripts de traçage."""
import numpy as np


def blur(field, sigma):
    r = int(3 * sigma)
    k = np.exp(-(np.arange(-r, r + 1) ** 2) / (2 * sigma * sigma))
    k /= k.sum()
    f = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, field)
    return np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 1, f)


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
