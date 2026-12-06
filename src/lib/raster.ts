/** Calculs sur des champs de valeurs (Float32Array de w × h), pour la texture du brouillard. */

/** Bruit de valeur lissé, en octaves (de `big` px à 4 px), normalisé entre 0 et 1. */
export function valueNoise(w: number, h: number, big: number, seed: number) {
  let s = seed;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const out = new Float32Array(w * h);
  let total = 0;
  for (let cell = big, amp = 1; cell >= 4; cell /= 2, amp *= 0.55) {
    const gw = Math.ceil(w / cell) + 2;
    const grid = Array.from({ length: gw * (Math.ceil(h / cell) + 2) }, rand);
    for (let y = 0; y < h; y++) {
      const gy = y / cell;
      const y0 = Math.floor(gy);
      const sy = smoothstep(0, 1, gy - y0);
      for (let x = 0; x < w; x++) {
        const gx = x / cell;
        const x0 = Math.floor(gx);
        const sx = smoothstep(0, 1, gx - x0);
        const i = y0 * gw + x0;
        const a = grid[i] + (grid[i + 1] - grid[i]) * sx;
        const b = grid[i + gw] + (grid[i + gw + 1] - grid[i + gw]) * sx;
        out[y * w + x] += (a + (b - a) * sy) * amp;
      }
    }
    total += amp;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

/** Flou par boîtes successives (≈ gaussien) de rayon r, sur place. */
export function boxBlur(src: Float32Array, w: number, h: number, r: number) {
  const tmp = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < h; y++) {
      let acc = 0;
      for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++) {
        tmp[y * w + x] = acc / (2 * r + 1);
        acc += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
      for (let y = 0; y < h; y++) {
        src[y * w + x] = acc / (2 * r + 1);
        acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
      }
    }
  }
}

/** Passage progressif de 0 à 1 quand v va de a à b. */
export function smoothstep(a: number, b: number, v: number) {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
