"""Redessine le plan de Tingen aux couleurs de l'atlas à partir de la carte de l'édition
hongkongaise du roman (« Map of Tingen Clean Version », wiki LotM).

    python -I scripts/trace-tingen.py <carte_source> [largeur_sortie]

Écrit scripts/data/tingen-base.jpg, que scripts/generate-city-maps.mjs encadre
(titre, cadre) pour produire public/maps/cities/tingen.svg.

La carte source est un plan gris sur fond blanc. On en extrait des masques :
  - fleuves : grandes zones gris moyen et unies ;
  - parcs : zones teintées de vert ;
  - bâti : zones hachurées (îlots) du centre-ville, plus les blocs isolés des faubourgs ;
  - rues : lignes blanches à l'intérieur du bâti ;
  - routes et voies ferrées : traits sombres sur le fond blanc.
Les inscriptions disparaissent d'elles-mêmes (un îlot est peint d'une couleur unie) ; les
cartouches (titre, carte de situation, légende, échelle, rose des vents) sont effacés.
Toutes les coordonnées ci-dessous sont exprimées pour une carte de 1000 px de large.
"""
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'scripts/data/tingen-base.jpg'

# Zones décoratives à effacer (x0, y0, x1, y1), pour une carte de 1000 x 706.
DECOR = [
    (55, 35, 202, 156),  # cartouche du titre
    (28, 436, 310, 706),  # carte de situation
    (400, 590, 740, 672),  # légende et échelle
    (800, 362, 902, 525),  # rose des vents
]
MARGIN = 34  # cadre de la carte source
NARROW_RIVER = (738, 20, 798, 215)  # boîte du cours d'eau étroit au nord-est

BG_IN, BG_OUT = np.array([31, 28, 23]), np.array([13, 14, 18])
BLOCK = np.array([78, 67, 49])
STREET = np.array([24, 21, 16])
WATER = np.array([22, 32, 46])
PARK = np.array([35, 48, 31])
GOLD = np.array([197, 160, 89])
ROAD = np.array([107, 90, 58])


def blur(a, r):
    """Flou gaussien d'un tableau 0-255 (via PIL)."""
    return np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), dtype=float)


def morph(mask, size, op):
    """Dilatation (op='max') ou érosion (op='min') d'un masque booléen."""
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
    """Bouche les trous d'un masque : tout ce qui n'est pas relié au bord est rempli."""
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


def main():
    src = Image.open(sys.argv[1]).convert('RGB')
    out_w = int(sys.argv[2]) if len(sys.argv) > 2 else 2400
    # Travail à 1000 px de large : les seuils ci-dessous sont réglés pour cette taille.
    work = src.resize((1000, round(src.height * 1000 / src.width)), Image.LANCZOS)
    rgb = np.asarray(work, dtype=float)
    lum = rgb.mean(axis=2)
    h, w = lum.shape

    # Effacement du cadre et des cartouches.
    erase = np.zeros((h, w), bool)
    erase[:MARGIN], erase[-MARGIN:], erase[:, :MARGIN], erase[:, -MARGIN:] = True, True, True, True
    for x0, y0, x1, y1 in DECOR:
        erase[y0:y1, x0:x1] = True
    lum[erase] = 255
    rgb[erase] = 255

    mean = blur(lum, 3)
    std = np.sqrt(np.maximum(blur(lum ** 2 / 255, 3) * 255 - mean ** 2, 0))
    # Texture fine : nulle sur les fleuves (aplats), forte sur les îlots hachurés.
    m1 = blur(lum, 1.2)
    fine = blur(np.sqrt(np.maximum(blur(lum ** 2 / 255, 1.2) * 255 - m1 ** 2, 0)), 3)

    # Parcs : légère dominante verte.
    tint = blur(np.clip(rgb[..., 1] - (rgb[..., 0] + rgb[..., 2]) / 2 + 128, 0, 255), 4) - 128
    park = components(open_(close((tint > 8) & (mean < 215), 5), 3), 150)

    # Fleuves : gris moyen, peu texturé, en grandes nappes ; les inscriptions posées dessus
    # sont absorbées par la fermeture.
    water = (mean < 175) & (mean > 60) & (fine < 13) & ~park
    # Le cours d'eau étroit du nord-est, trop fin pour le critère général, est repris à part.
    x0, y0, x1, y1 = NARROW_RIVER
    narrow = np.zeros_like(water)
    narrow[y0:y1, x0:x1] = (mean[y0:y1, x0:x1] < 185) & (mean[y0:y1, x0:x1] > 60)
    water = components(open_(close(water | open_(narrow, 3), 11), 5), 900)

    # Bâti : tout ce qui n'est pas blanc, une fois flouté (îlots hachurés et rues fines). Le
    # flou déborde des berges : on écarte donc une bande autour des fleuves.
    built = (blur(lum, 5) < 236) & ~morph(water, 11, 'max') & ~park
    city = fill_holes(components(open_(close(built, 9), 7), 4000)) & ~water & ~park
    # Blocs isolés des faubourgs : sombres et unis.
    suburbs = components((mean < 150) & (std < 35) & ~water & ~park & ~city, 25)
    # Rues : clair à l'intérieur de la ville.
    streets = city & (lum > 214)
    # Routes et voies ferrées hors de la ville : traits sombres sur fond blanc.
    lines = (lum < 170) & ~city & ~water & ~park & ~suburbs & ~erase

    # Rendu agrandi : chaque masque est agrandi en douceur puis seuillé.
    scale = out_w / w
    H = round(h * scale)

    def up(mask, soft=False):
        im = Image.fromarray((mask * 255).astype(np.uint8)).resize((out_w, H), Image.BICUBIC)
        a = np.asarray(im, dtype=float) / 255
        return np.clip(a, 0, 1) if soft else a > 0.5

    yy, xx = np.mgrid[0:H, 0:out_w]
    d = np.sqrt(((xx - out_w * 0.55) / out_w) ** 2 + ((yy - H * 0.45) / H) ** 2) / 0.75
    t = np.clip(d, 0, 1)[..., None]
    img = BG_IN * (1 - t) + BG_OUT * t

    def paint(alpha, color):
        nonlocal img
        a = alpha[..., None] if alpha.ndim == 2 else alpha
        img = img * (1 - a) + color * a

    texture = np.asarray(Image.fromarray(lum.astype(np.uint8)).resize((out_w, H), Image.BICUBIC), dtype=float) / 255

    paint(up(lines, True) * 0.55, ROAD)
    paint(up(park, True), PARK)
    paint(up(suburbs, True), BLOCK)
    city_up = up(city, True)
    shade = (0.78 + 0.3 * texture)[..., None]
    img = img * (1 - city_up[..., None]) + (BLOCK * shade) * city_up[..., None]
    paint(up(streets, True) * city_up * 0.9, STREET)
    water_up = up(water)
    edge = morph(water_up, 5, 'max') & ~water_up
    paint(edge.astype(float) * 0.55, GOLD)
    paint(water_up.astype(float), WATER)
    city_hard = city_up > 0.5
    city_edge = morph(city_hard, 5, 'max') & ~city_hard
    paint(city_edge.astype(float) * 0.5, GOLD)
    park_hard = up(park)
    paint((morph(park_hard, 3, 'max') & ~park_hard).astype(float) * 0.35, GOLD)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(OUT, quality=88, optimize=True)
    print(f'Plan écrit : {OUT} ({out_w} x {H})')


if __name__ == '__main__':
    main()
