import type L from 'leaflet';
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { WORLD_ATTRIBUTION, WORLD_MAP } from '../../config/map';
import type { MapImage } from '../../data/types';
import { boundsOf } from '../../lib/coords';
import { fogCanvas } from '../../lib/fog';
import { createSvgTileLayer, createUnderlay } from '../../lib/svgTileLayer';

/**
 * Fond de carte : le SVG découpé en tuiles raster (voir svgTileLayer.ts), avec le brouillard
 * anti-spoil par-dessus sur la carte du monde, et les crédits des cartes de référence.
 */
export function SvgTiles({ image, fog }: { image: MapImage; fog: boolean }) {
  const map = useMap();
  useEffect(() => {
    const isWorld = image === WORLD_MAP;
    const overlay = fog && isWorld ? fogCanvas(image) : null;
    const layer = createSvgTileLayer(image, boundsOf(image), overlay).addTo(map);

    // Sous-couche sans jointures, sous les tuiles (voir createUnderlay).
    if (!map.getPane('underlay')) map.createPane('underlay').style.zIndex = '150';
    const underlay = createUnderlay(image, boundsOf(image), overlay, 'underlay');
    let underlayLayer: L.ImageOverlay | null = null;
    void underlay.layer.then((l) => {
      underlayLayer = l;
      if (l && map.hasLayer(layer)) l.addTo(map);
    });

    map.attributionControl?.setPrefix(false);
    if (isWorld) map.attributionControl?.addAttribution(WORLD_ATTRIBUTION);
    return () => {
      layer.remove();
      underlay.cancel();
      underlayLayer?.remove();
      if (isWorld) map.attributionControl?.removeAttribution(WORLD_ATTRIBUTION);
    };
  }, [image, map, fog]);
  return null;
}
