// Throwaway helper for stand-in art: a tiny character-grid canvas that outputs TECH.md palette grids.
export class CG {
  constructor(w, h, fill = '.') { this.w = w; this.h = h; this.c = Array.from({ length: h }, () => Array(w).fill(fill)); }
  px(x, y, k) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y][x] = k; return this; }
  get(x, y) { return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.c[y][x] : '.'; }
  rect(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, k); return this; }
  ell(cx, cy, rx, ry, k) {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
      if ((x * x) / (rx * rx + 0.3) + (y * y) / (ry * ry + 0.3) <= 1) this.px(Math.round(cx + x), Math.round(cy + y), k);
    return this;
  }
  line(x0, y0, x1, y1, k) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.px(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), k);
    return this;
  }
  /** 1px outline in key k around every opaque pixel. */
  outline(k) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.c[y][x] === '.')
      if (this.get(x - 1, y) !== '.' || this.get(x + 1, y) !== '.' || this.get(x, y - 1) !== '.' || this.get(x, y + 1) !== '.') add.push([x, y]);
    for (const [x, y] of add) this.c[y][x] = k;
    return this;
  }
  /** Replace key a with b where fn(x,y) is true. */
  swap(a, b, fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.c[y][x] === a && (!fn || fn(x, y))) this.c[y][x] = b; return this; }
  shift(dx, dy) {
    const n = new CG(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.c[y][x] !== '.') n.px(x + dx, y + dy, this.c[y][x]);
    return n;
  }
  clone() { const n = new CG(this.w, this.h); n.c = this.c.map(r => r.slice()); return n; }
  grid() { return this.c.map(r => r.join('')); }
}
/** Deterministic 0..1 hash for tile textures. */
export function hash(x, y, s = 0) { let n = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; n = (n ^ (n >> 13)) * 1274126177 | 0; return ((n ^ (n >> 16)) >>> 0) / 4294967296; }
/** Build a 16x16 tile from fn(x, y) -> palette key. */
export function tile(fn) { const g = new CG(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) g.px(x, y, fn(x, y)); return g.grid(); }
