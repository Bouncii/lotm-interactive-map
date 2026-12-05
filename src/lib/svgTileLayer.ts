import L from 'leaflet';
import type { MapImage } from '../data/types';
import { ZOOM } from '../config/map';
import { toMapPoint } from './coords';

/**
 * Affiche une grande image SVG sous forme de tuiles raster, dessinées dans le navigateur.
 *
 * Une ImageOverlay SVG est re-rastérisée en entier à chaque image d'une animation de zoom,
 * ce qui fait ramer dès que la carte est détaillée. Ici, chaque tuile de 256 px est rendue
 * une seule fois, à la résolution de son niveau de zoom, puis Leaflet ne fait que
 * l'agrandir ou la réduire pendant les animations.
 */
export function createSvgTileLayer(
  image: MapImage,
  bounds: L.LatLngBoundsExpression,
  /** Calque dessiné par-dessus, à la taille de l'image (ex. le brouillard anti-spoil). */
  overlay: HTMLCanvasElement | null = null,
) {
  const svg = new Image();
  svg.src = image.imageUrl;
  const ready = svg.decode();

  // Rendu des tuiles une par une, en tâches séparées, pour ne pas bloquer une image entière.
  const queue: (() => void)[] = [];
  let draining = false;
  const drain = () => {
    const job = queue.shift();
    if (!job) {
      draining = false;
      return;
    }
    job();
    setTimeout(drain, 0);
  };
  const schedule = (job: () => void) => {
    queue.push(job);
    if (!draining) {
      draining = true;
      setTimeout(drain, 0);
    }
  };

  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const TILE = 256;
  /**
   * Débord de chaque tuile sur ses voisines (px écran). Aux zooms fractionnaires, Leaflet place
   * les tuiles à des positions sous-pixel et le navigateur laisse parfois un interstice d'un
   * pixel entre deux tuiles, où le fond sombre apparaît. La tuile est donc dessinée un peu plus
   * grande, avec le vrai contenu de la carte dans le débord : aucune déformation.
   */
  const BLEED = 1;

  const Layer = L.GridLayer.extend({
    createTile(this: L.GridLayer, coords: L.Coords, done: L.DoneCallback) {
      const size = this.getTileSize();
      const canvas = document.createElement('canvas');
      canvas.width = (size.x + BLEED) * ratio;
      canvas.height = (size.y + BLEED) * ratio;
      const map = (this as unknown as { _map: L.Map })._map;

      void ready.then(() =>
        schedule(() => {
          // Coins de la tuile → pixels de l'image source.
          const nw = map.unproject([coords.x * size.x, coords.y * size.y], coords.z);
          const se = map.unproject([(coords.x + 1) * size.x, (coords.y + 1) * size.y], coords.z);
          const [y0, x0] = toMapPoint(nw.lat, nw.lng, image, false);
          const [, x1] = toMapPoint(se.lat, se.lng, image, false);
          const ctx = canvas.getContext('2d');
          if (ctx) {
            // Le SVG est vectoriel : le navigateur le rastérise à la taille demandée, donc net à tout zoom.
            // Échelle calculée sur la taille nominale : le débord montre la suite de la carte.
            const scale = (size.x * ratio) / (x1 - x0);
            ctx.setTransform(scale, 0, 0, scale, -x0 * scale, -y0 * scale);
            ctx.drawImage(svg, 0, 0, image.width, image.height);
            if (overlay) ctx.drawImage(overlay, 0, 0, image.width, image.height);
          }
          done(undefined, canvas);
        }),
      );
      return canvas;
    },
    _initTile(this: L.GridLayer, tile: HTMLElement) {
      // Leaflet fixe la taille de la tuile à tileSize ; on l'agrandit du débord.
      (L.GridLayer.prototype as unknown as { _initTile: (t: HTMLElement) => void })._initTile.call(this, tile);
      const size = this.getTileSize();
      tile.style.width = `${size.x + BLEED}px`;
      tile.style.height = `${size.y + BLEED}px`;
    },
  });

  const Ctor = Layer as unknown as new (options: L.GridLayerOptions) => L.GridLayer;
  // minZoom/maxZoom explicites : par défaut un GridLayer n'affiche rien sous le zoom 0,
  // or la vue d'ensemble en CRS.Simple est à un zoom négatif.
  return new Ctor({
    bounds,
    tileSize: TILE,
    minZoom: ZOOM.min,
    maxZoom: ZOOM.max,
    noWrap: true,
    updateWhenZooming: false,
    keepBuffer: 4,
  });
}
