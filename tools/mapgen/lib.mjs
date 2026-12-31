// SIX DROWNED BELLS map carving helper for chapter teams. Rooms are carved into a solid block, then walls are dressed
// automatically (cap, tall face, ribs, variants) and small floor decals are scattered with a fixed seed.
// The output is a plain data file in src/data/maps; nothing here ships with the game.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

export class Carver {
  /** opts: floor, cap, low: chars that are solid but open to the sky (water, hedge); face(x,y,storey,tall) -> char; tall = max face rows */
  constructor(w, h, o) { this.w = w; this.h = h; this.o = o; this.g = Array.from({ length: h }, () => Array(w).fill('#')); }
  set(x, y, c) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.g[y][x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.g[y][x] : '#'; }
  rect(x, y, w, h, c = '.') { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  /** Path of tile rects between corner points, `n` tiles wide (top-left based). Only paints over open floor or solid. */
  path(pts, n = 2, c = ':') {
    for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k]; this.rect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) + n, Math.abs(y1 - y0) + n, c); }
    return this;
  }
  /** Stamp rows of chars; space = leave as is, '#' = wall. */
  stamp(x, y, rows) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ' ') this.set(x + i, y + j, c); })); return this; }
  scatter(table, seed, skip = () => false) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.g[y][x] === this.o.floor && !skip(x, y)) {
      let r = hash(x, y, seed); for (const [c, p] of table) { if (r < p) { this.g[y][x] = c; break; } r -= p; }
    }
    return this;
  }
  finish() {
    const { cap, face, tall = 2 } = this.o, open = (x, y) => this.get(x, y) !== '#', out = this.g.map(r => r.slice()), storey = {};
    for (let x = 0; x < this.w; x++) for (let y = this.h - 1; y >= 0; y--) {
      if (this.g[y][x] !== '#') continue;
      let s = 0; for (let k = 1; k <= tall; k++) if (open(x, y + k) && y + k < this.h) { s = k; break; }
      if (!s) continue;
      if (open(x, y - 1) && y > 0) continue;            // keep a cap row under open floor
      storey[x + ',' + y] = s; out[y][x] = face(x, y, s);
    }
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.g[y][x] !== '#' || storey[x + ',' + y]) continue;
      let near = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (open(x + i, y + j) || storey[(x + i) + ',' + (y + j)]) near = true;
      out[y][x] = near ? cap : ' ';
    }
    return out.map(r => r.join(''));
  }
}

const val = v => JSON.stringify(v).replace(/"([a-zA-Z_]\w*)":/g, '$1:').replace(/([,{])(?=[a-zA-Z_]\w*:)/g, '$1 ').replace(/:(?=[\d"{\[tf-])/g, ': ').replace(/\}$/, ' }');
/** Write src/data/maps/<file>.js from { id: def } with readable rows. */
export function writeMaps(file, header, maps) {
  let s = header.trim().split('\n').map(l => '// ' + l).join('\n') + '\nexport const MAPS = {\n';
  for (const [id, d] of Object.entries(maps)) {
    s += `  ${id}: {\n`;
    for (const [k, v] of Object.entries(d)) {
      if (k === 'ground') s += '    ground: [\n' + v.map(r => `      ${JSON.stringify(r)},\n`).join('') + '    ],\n';
      else if (Array.isArray(v)) s += v.length ? `    ${k}: [\n` + v.map(o => `      ${val(o)},\n`).join('') + '    ],\n' : `    ${k}: [],\n`;
      else s += `    ${k}: ${typeof v === 'object' ? val(v) : JSON.stringify(v)},\n`;
    }
    s += '  },\n';
  }
  fs.writeFileSync(path.join(root, 'src/data/maps', file), s + '};\n'); console.log('wrote', file);
}
/** Short prop list: "name x,y x,y; name x,y" */
export const props = (str, pre = '') => str.split(';').map(s => s.trim()).filter(Boolean).flatMap(s => { const [n, ...at] = s.split(/\s+/); return at.map(a => { const [x, y] = a.split(',').map(Number); return { t: pre + n, x, y }; }); });
export const spawns = (str) => props(str);
