// Tiny helpers for the art generators in tools/artgen/. The generators are the SOURCE for src/art/{hero,fx,npcs,ui}.js:
// parts are hand-drawn as text here, composed into frames, and written out as plain static grids.
// Regenerate with:  node tools/artgen/build.mjs
import fs from 'node:fs'; import path from 'node:path';
export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

// part from a template string: rows split on newline, leading/trailing blank lines dropped. ' ' and '.' are transparent.
export const P = s => s.split('\n').map(r => r.trim()).filter(r => r.length);

export class Cv {
  constructor(w, h) { this.w = w; this.h = h; this.a = Array.from({ length: h }, () => Array(w).fill('.')); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h && c !== '.' && c !== ' ') this.a[y][x] = c; return this; }
  clr(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y][x] = '.'; return this; }
  get(x, y) { return (x >= 0 && y >= 0 && x < this.w && y < this.h) ? this.a[y][x] : '.'; }
  put(part, x = 0, y = 0) { if (!part) return this; part.forEach((row, j) => { for (let i = 0; i < row.length; i++) this.set(x + i, y + j, row[i]); }); return this; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  line(x0, y0, x1, y1, c) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); return this; }
  // add a 1px outline of colour c around every opaque pixel (4-neighbour, or 8 with diag=true)
  outline(c, diag = false) { const src = this.a.map(r => r.slice());
    const op = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && src[y][x] !== '.';
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!op(x, y)) {
      if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1) || (diag && (op(x - 1, y - 1) || op(x + 1, y - 1) || op(x - 1, y + 1) || op(x + 1, y + 1)))) this.a[y][x] = c; }
    return this; }
  grid() { return this.a.map(r => r.join('')); }
}
export const flipH = g => g.map(r => [...r].reverse().join(''));
export const flipV = g => g.slice().reverse();
export const fromGrid = g => { const c = new Cv(g[0].length, g.length); c.put(g); return c; };
// EPX / scale2x for smooth 2x lettering
export function scale2x(g) { const h = g.length, w = g[0].length, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? '.' : g[y][x];
  const o = Array.from({ length: h * 2 }, () => Array(w * 2).fill('.'));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
    let e0 = p, e1 = p, e2 = p, e3 = p;
    if (C === A && C !== D && A !== B) e0 = A; if (A === B && A !== C && B !== D) e1 = B;
    if (D === C && D !== B && C !== A) e2 = C; if (B === D && B !== A && D !== C) e3 = D;
    o[y * 2][x * 2] = e0; o[y * 2][x * 2 + 1] = e1; o[y * 2 + 1][x * 2] = e2; o[y * 2 + 1][x * 2 + 1] = e3; }
  return o.map(r => r.join('')); }

// ---- writer ---------------------------------------------------------------------------------------------
const q = s => JSON.stringify(s);
function gridStr(g, ind) { return '[\n' + g.map(r => ind + '  ' + q(r) + ',').join('\n') + '\n' + ind + ']'; }
export function spriteStr(sp, ind = '  ') {
  const meta = Object.entries(sp).filter(([k]) => k !== 'anims').map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(', ');
  let s = `{ ${meta}, anims: {\n`;
  for (const [an, a] of Object.entries(sp.anims)) {
    const m = Object.entries(a).filter(([k]) => k !== 'frames').map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(', ');
    s += `${ind}  ${an}: { ${m}, frames: [\n` + a.frames.map(f => ind + '    ' + gridStr(f, ind + '    ')).join(',\n') + `\n${ind}  ] },\n`;
  }
  return s + `${ind}} }`;
}
export function writeModule(file, header, tables) {
  let s = header.trim().split('\n').map(l => '// ' + l).join('\n') + '\n';
  for (const [exp, table] of Object.entries(tables)) {
    s += `export const ${exp} = {\n`;
    for (const [name, sp] of Object.entries(table)) s += `  ${name}: ${spriteStr(sp)},\n`;
    s += '};\n';
  }
  fs.writeFileSync(path.join(ROOT, file), s); console.log('wrote', file, (s.length / 1024).toFixed(1) + 'KB');
}
export const anim = (ms, frames, extra = {}) => ({ ms, ...extra, frames });
export const still = g => ({ ms: 0, frames: [g] });
