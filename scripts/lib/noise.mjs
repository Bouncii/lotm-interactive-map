/**
 * Texture de brume précalculée (PNG répétable), pour remplacer feTurbulence :
 * un filtre SVG est recalculé à chaque image pendant un zoom, une image non.
 */
import { deflateSync } from 'node:zlib';
import { rng } from './procgen.mjs';

/** Bruit de valeur périodique (répétable sans couture), somme de plusieurs octaves, dans [0, 1]. */
function tileableNoise(size, baseCells, octaves, seed) {
  const rand = rng(seed);
  const out = new Float32Array(size * size);
  let amp = 1;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const cells = baseCells << o;
    const grid = Float32Array.from({ length: cells * cells }, () => rand());
    const at = (i, j) => grid[((j + cells) % cells) * cells + ((i + cells) % cells)];
    const smooth = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < size; y++) {
      const gy = (y / size) * cells;
      const j = Math.floor(gy);
      const ty = smooth(gy - j);
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * cells;
        const i = Math.floor(gx);
        const tx = smooth(gx - i);
        const top = at(i, j) + (at(i + 1, j) - at(i, j)) * tx;
        const bottom = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * tx;
        out[y * size + x] += amp * (top + (bottom - top) * ty);
      }
    }
    total += amp;
    amp /= 2;
  }
  return out.map((v) => v / total);
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

/** PNG RGBA d'une brume de couleur [r, g, b], dont l'opacité suit le bruit. */
export function mistTexturePng({ size = 256, rgb = [154, 160, 180], seed = 7 } = {}) {
  const n = tileableNoise(size, 4, 4, seed);
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filtre PNG « None »
    for (let x = 0; x < size; x++) {
      const o = y * (size * 4 + 1) + 1 + x * 4;
      const a = Math.min(1, Math.max(0, (n[y * size + x] - 0.3) * 1.9));
      raw[o] = rgb[0];
      raw[o + 1] = rgb[1];
      raw[o + 2] = rgb[2];
      raw[o + 3] = Math.round(a * 255);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // profondeur
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
