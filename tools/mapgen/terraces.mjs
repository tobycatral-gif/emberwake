// Carving helper for open terrace maps (chapter 1 and town). Courts are irregular blobs standing in the tide; `up` adds a
// higher terrace behind a court with a two-tile ledge under it. Output is plain map data (see lib.mjs writeMaps).
import { hash } from './lib.mjs';
const smooth = (x, y, c, s) => { const fx = x / c, fy = y / c, i = Math.floor(fx), j = Math.floor(fy); let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = hash(i, j, s), b = hash(i + 1, j, s), d = hash(i, j + 1, s), e = hash(i + 1, j + 1, s); return a + (b - a) * u + (d - a) * v + (a - b - d + e) * u * v; };
export class Terraces {
  constructor(w, h, seed = 1) { this.w = w; this.h = h; this.seed = seed; this.g = Array.from({ length: h }, () => Array(w).fill(' ')); }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.g[y][x] : ' '; }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y][x] = c; return this; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  /** Irregular court: a rounded rectangle whose rim wanders. amp = how far (tiles). only = paint only over these chars. */
  court(x, y, w, h, o = {}) {
    const { c = '.', amp = 1.6, round = 3.4, only = null, seed = 0 } = o, cx = x + w / 2, cy = y + h / 2;
    for (let j = Math.floor(y - 3); j <= y + h + 3; j++) for (let i = Math.floor(x - 3); i <= x + w + 3; i++) {
      const dx = Math.max(0, Math.abs(i + 0.5 - cx) - (w / 2 - round)), dy = Math.max(0, Math.abs(j + 0.5 - cy) - (h / 2 - round)), d = Math.hypot(dx, dy) - round + (smooth(i, j, 3.3, this.seed + seed) - 0.5) * 2 * amp;
      if (d < 0 && (!only || only.includes(this.get(i, j)))) this.set(i, j, c); }
    return this;
  }
  /** Blob of a floor kind (rime, puddle, suds, turf) laid over existing floor. */
  patch(x, y, w, h, c, only = '.', seed = 0) { return this.court(x, y, w, h, { c, only, amp: 0.9, round: Math.min(w, h) / 2, seed: seed + 50 }); }
  /** Higher terrace: blob of floor, then `tall` rows of ledge below its lower rim wherever floor continues underneath. */
  up(x, y, w, h, o = {}) {
    const t = new Terraces(this.w, this.h, this.seed); t.court(x, y, w, h, { amp: 1, round: 2.4, ...o, c: 'u' }); const tall = o.tall || 2;
    for (let i = 0; i < this.w; i++) for (let j = this.h - 1; j >= 0; j--) if (t.g[j][i] === 'u') { for (let q = 1; q <= tall; q++) if (this.get(i, j + q) !== ' ' || this.get(i, j + tall + 1) !== ' ') this.set(i, j + q, 'T'); break; }
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) if (t.g[j][i] === 'u') this.set(i, j, o.c || '.');
    return this;
  }
  path(pts, n = 2, c = ':', only = '.,Fgf') { for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; for (let j = Math.min(y0, y1); j < Math.max(y0, y1) + n; j++) for (let i = Math.min(x0, x1); i < Math.max(x0, x1) + n; i++) if (!only || only.includes(this.get(i, j))) this.set(i, j, c); } return this; }
  /** Remove single-tile spikes and pinholes so every edge reads as a shoreline. */
  tidy(keep = 'mpsD:') {
    for (let pass = 0; pass < 2; pass++) { const src = this.g.map(r => r.slice()), S = (x, y) => (src[y] || [])[x] || ' ';
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = src[y][x], n = [S(x - 1, y), S(x + 1, y), S(x, y - 1), S(x, y + 1)], open = n.filter(v => v === ' ').length;
        if (c !== ' ' && !keep.includes(c) && c !== 'T' && open >= 3) this.g[y][x] = ' '; else if (c === ' ' && open === 0) this.g[y][x] = '.'; } }
    return this; }
  /** Water basins need a full rim of floor: cells that would leak into the open become floor again. */
  rims(c = 'w', floor = '.') { for (let p = 0; p < 2; p++) for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.g[y][x] === c) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (' Tms'.includes(this.get(x + i, y + j))) this.g[y][x] = floor; return this; }
  rows() { return this.g.map(r => r.join('')); }
  print(marks = []) { const o = this.g.map(r => r.slice()); for (const [x, y, c] of marks) if (o[Math.floor(y)]) o[Math.floor(y)][Math.floor(x)] = c; console.log('    ' + Array.from({ length: this.w }, (_, i) => i % 10).join('')); o.forEach((r, y) => console.log(String(y).padStart(3) + ' ' + r.join(''))); }
}
