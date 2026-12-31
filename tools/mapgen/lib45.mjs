// Small room carver for chapters 4 and 5. Only used to WRITE src/data/maps/ch4.js and ch5.js; the shipped maps are plain data.
import fs from 'node:fs';
const hash = (x, y, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 97531) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; };
export class Grid {
  constructor(w, h, fill = ' ') { this.w = w; this.h = h; this.c = Array.from({ length: h }, () => Array(w).fill(fill)); }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? ' ' : this.c[y][x]; }
  set(x, y, ch) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y][x] = ch; }
  rect(x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, ch); return this; }
  /** Fill, but only over the listed chars. */
  over(x, y, w, h, ch, on = '.,') { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (on.includes(this.get(i, j))) this.set(i, j, ch); return this; }
  cells(ch, list, on = '.,:') { for (const [x, y] of list) if (on.includes(this.get(x, y))) this.set(x, y, ch); return this; }
  /** Scatter a decal over plain floor, about one cell in n. */
  scatter(ch, n, seed, on = '.') { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (on.includes(this.c[y][x]) && hash(x, y, seed) % n === 0) this.c[y][x] = ch; return this; }
  /** Walls round every carved cell: a face above floors, caps elsewhere. faces(x, y) picks the face char. */
  walls(faces) {
    const open = (x, y) => !' XW'.includes(this.get(x, y));
    const o = this.c.map((r, y) => r.map((c, x) => open(x, y))), O = (x, y) => !!(o[y] && o[y][x]);
    const face = this.c.map((r, y) => r.map((c, x) => !O(x, y) && O(x, y + 1)));
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (o[y][x]) continue;
      if (face[y][x]) { this.c[y][x] = faces(x, y); if (O(x, y - 1)) console.log(`thin wall at ${x},${y}`); continue; }
      let near = false; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (O(x + i, y + j) || (face[y + j] && face[y + j][x + i])) near = true;
      this.c[y][x] = near ? 'X' : ' ';
    }
    return this;
  }
  /** Hull: every deck cell that touches the sea becomes a rail (chapter 5). keep(x, y) = true leaves the edge open. */
  rails(keep) {
    const deck = this.c.map(r => r.map(c => '.,:gnXWcvDS'.includes(c))), D = (x, y) => !!(deck[y] && deck[y][x]);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (!'.,:gn'.includes(this.c[y][x]) || (keep && keep(x, y))) continue;
      const ch = y > 0 && !D(x, y - 1) ? 'u' : y < this.h - 1 && !D(x, y + 1) ? 'r' : x > 0 && !D(x - 1, y) ? '[' : x < this.w - 1 && !D(x + 1, y) ? ']' : null; if (ch) this.c[y][x] = ch;
    }
    return this;
  }
  /** Gangplank across the sea; opens the rails it touches at both ends. */
  plank(x, y, w, h, ch) {
    this.rect(x, y, w, h, ch); const e = ch === 'p' ? [[x - 1, y, 1, h], [x + w, y, 1, h]] : [[x, y - 1, w, 1], [x, y + h, w, 1]];
    for (const [a, b, c, d] of e) for (let j = b; j < b + d; j++) for (let i = a; i < a + c; i++) if ('ru[].,'.includes(this.get(i, j))) this.set(i, j, ':'); return this;
  }
  rows() { return this.c.map(r => r.join('')); }
}
export { hash };
const val = v => typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[ ${v.map(val).join(', ')} ]` : v && typeof v === 'object' ? `{ ${Object.entries(v).map(([k, x]) => `${k}: ${val(x)}`).join(', ')} }` : String(v);
export function write(file, header, maps) {
  let s = header + 'export const MAPS = {\n';
  for (const [id, m] of Object.entries(maps)) {
    s += `  ${id}: {\n`;
    for (const [k, v] of Object.entries(m)) {
      if (k === 'ground') s += '    ground: [\n' + v.map(r => '      ' + JSON.stringify(r) + ',\n').join('') + '    ],\n';
      else if (Array.isArray(v) && v.length > 1) s += `    ${k}: [\n` + v.map(e => '      ' + val(e) + ',\n').join('') + '    ],\n';
      else s += `    ${k}: ${val(v)},\n`;
    }
    s += '  },\n';
  }
  fs.writeFileSync(file, s + '};\n'); console.log('wrote ' + file);
}
