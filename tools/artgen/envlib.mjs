// Helpers for the environment / creature art generators (town.mjs, ch1.mjs). Used by build_env.mjs and preview_env.mjs.
// The generators are the SOURCE for src/art/town.js and src/art/ch1.js. Regenerate with: node tools/artgen/build_env.mjs
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { Cv, P, flipH, ROOT } from './lib.mjs';
export { Cv, P, flipH, ROOT };

// ---- deterministic noise -------------------------------------------------------------------------------
export function rnd(x, y, s = 0) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
export const mod = (a, n) => ((a % n) + n) % n;

// ---- tiles ---------------------------------------------------------------------------------------------
/** 16x16 tile from fn(x,y) -> palette key */
export function gen(fn, w = 16, h = 16) { const g = []; for (let y = 0; y < h; y++) { let r = ''; for (let x = 0; x < w; x++) r += fn(x, y); g.push(r); } return g; }
/** hand-drawn tile from a template (checked 16x16) */
export function T16(s) { const g = P(s); if (g.length !== 16 || g.some(r => r.length !== 16)) throw new Error('bad tile:\n' + g.join('\n')); return g; }
/** overlay: marks is a list of [x,y,"chars"] written onto a copy of grid ('.' in chars = keep) */
export function over(grid, marks) { const a = grid.map(r => r.split('')); const H = a.length, W = a[0].length;
  for (const [x, y, s] of marks) for (let i = 0; i < s.length; i++) if (s[i] !== '.' && s[i] !== ' ') a[mod(y, H)][mod(x + i, W)] = s[i];
  return a.map(r => r.join('')); }
/** overlay a part (array of rows, ' ' or '.' transparent) at x,y */
export function overPart(grid, part, x, y) { return over(grid, part.map((r, j) => [x, y + j, r])); }

// ---- canvas extras -------------------------------------------------------------------------------------
export function cv(w, h) { return new Cv(w, h); }
/** filled ellipse; fn(x,y,nx,ny) may return the colour (nx,ny in -1..1) */
export function ell(c, cx, cy, rx, ry, col) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
    if (nx * nx + ny * ny <= 1) c.set(x, y, typeof col === 'function' ? col(x, y, nx, ny) : col); }
  return c; }
/** shaded ball: [dark, mid, light] lit from top-left, optional glint */
export function ball(c, cx, cy, rx, ry, ramp, glint) {
  ell(c, cx, cy, rx, ry, (x, y, nx, ny) => { const d = nx * 0.6 + ny * 0.8; return d > 0.42 ? ramp[0] : d < -0.38 ? ramp[2] : ramp[1]; });
  if (glint) c.set(Math.round(cx - rx * 0.45), Math.round(cy - ry * 0.5), glint);
  return c; }
/** stamp layer L onto dst with a 1px outline in colour out (only where dst is empty or keepUnder is false) */
export function stamp(dst, L, out, opts = {}) {
  const diag = !!opts.diag;
  if (out) for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.get(x, y) === '.') {
    const n = L.get(x - 1, y) !== '.' || L.get(x + 1, y) !== '.' || L.get(x, y - 1) !== '.' || L.get(x, y + 1) !== '.' ||
      (diag && (L.get(x - 1, y - 1) !== '.' || L.get(x + 1, y - 1) !== '.' || L.get(x - 1, y + 1) !== '.' || L.get(x + 1, y + 1) !== '.'));
    if (n && !(opts.soft && dst.get(x, y) !== '.')) dst.set(x + (opts.dx || 0), y + (opts.dy || 0), out);
    else if (n && opts.soft) dst.set(x + (opts.dx || 0), y + (opts.dy || 0), opts.soft); }
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) dst.set(x + (opts.dx || 0), y + (opts.dy || 0), L.get(x, y));
  return dst; }
/** part (rows) -> Cv layer of size w,h at offset */
export function layer(w, h, part, x = 0, y = 0) { const c = new Cv(w, h); if (part) c.put(part, x, y); return c; }
/** horizontally shear a grid: each row shifted by fn(y) px */
export function shear(grid, fn) { const w = grid[0].length; return grid.map((r, y) => { const s = Math.round(fn(y)); const a = Array(w).fill('.');
  for (let x = 0; x < w; x++) { const nx = x + s; if (nx >= 0 && nx < w) a[nx] = r[x]; } return a.join(''); }); }
export function shift(grid, dx, dy) { const w = grid[0].length, h = grid.length; const o = Array.from({ length: h }, () => Array(w).fill('.'));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h) o[ny][nx] = grid[y][x]; }
  return o.map(r => r.join('')); }
/** replace colours by map {from:to} */
export function recolor(grid, map) { return grid.map(r => [...r].map(ch => map[ch] || ch).join('')); }
/** pad/centre a part into a w x h cell so that the part's bottom-centre sits at (ax, ay) */
export function cell(w, h, part, ax, ay) { const c = new Cv(w, h); const pw = part[0].length, ph = part.length; c.put(part, Math.round(ax - pw / 2), ay - ph); return c.grid(); }
/** flat ground-contact shadow (ellipse) */
export function shadow(c, cx, cy, rx, ry, col) { return ell(c, cx, cy, rx, ry, col); }

// ---- module writer -------------------------------------------------------------------------------------
const q = s => JSON.stringify(s);
const gridStr = (g, ind) => '[\n' + g.map(r => ind + '  ' + q(r) + ',').join('\n') + '\n' + ind + ']';
export function writeEnvModule(file, header, TILES, SPRITES) {
  let s = header.trim().split('\n').map(l => '// ' + l).join('\n') + '\n';
  s += 'export const TILES = {\n';
  for (const [set, tiles] of Object.entries(TILES)) {
    s += `  ${set}: {\n`;
    for (const [id, t] of Object.entries(tiles)) {
      s += `    // ${t.name}\n    ${q(id)}: { name:${q(t.name)}, solid:${!!t.solid}, grid: ${gridStr(t.grid, '    ')}`;
      if (t.anim) s += `, ms:${t.ms}, anim: [\n` + t.anim.map(g => '      ' + gridStr(g, '      ')).join(',\n') + '\n    ]';
      if (t.variants) s += `, variants: [\n` + t.variants.map(g => '      ' + gridStr(g, '      ')).join(',\n') + '\n    ]';
      s += ' },\n';
    }
    s += '  },\n';
  }
  s += '};\nexport const SPRITES = {\n';
  for (const [name, sp] of Object.entries(SPRITES)) {
    const meta = Object.entries(sp).filter(([k]) => k !== 'anims').map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(', ');
    s += `  ${name}: { ${meta}, anims: {\n`;
    for (const [an, a] of Object.entries(sp.anims)) {
      const m = Object.entries(a).filter(([k]) => k !== 'frames').map(([k, v]) => `${k}:${JSON.stringify(v)}`).join(', ');
      s += `    ${an}: { ${m}, frames: [\n` + a.frames.map(f => '      ' + gridStr(f, '      ')).join(',\n') + '\n    ] },\n';
    }
    s += '  } },\n';
  }
  s += '};\n';
  fs.writeFileSync(path.join(ROOT, file), s); console.log('wrote', file, (s.length / 1024).toFixed(1) + 'KB');
}
export const anim = (ms, frames, extra = {}) => ({ ms, ...extra, frames });
export const still = g => ({ ms: 0, frames: [g] });

// ---- PNG output for previews ---------------------------------------------------------------------------
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
export class Img {
  constructor(w, h, bg = [43, 43, 51]) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 3); for (let i = 0; i < w * h; i++) { this.d[i * 3] = bg[0]; this.d[i * 3 + 1] = bg[1]; this.d[i * 3 + 2] = bg[2]; } }
  px(x, y, rgb) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 3; this.d[i] = rgb[0]; this.d[i + 1] = rgb[1]; this.d[i + 2] = rgb[2]; }
  fill(x, y, w, h, rgb) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, rgb); }
  /** draw a palette grid at x,y; flip mirrors */
  grid(g, PAL, x, y, flip = false) { const w = g[0].length; for (let j = 0; j < g.length; j++) for (let i = 0; i < w; i++) { const hex = PAL[g[j][flip ? w - 1 - i : i]]; if (hex) this.px(x + i, y + j, hexRgb(hex)); else if (hex === undefined) this.px(x + i, y + j, [255, 0, 255]); } }
  blit(src, x, y) { for (let j = 0; j < src.h; j++) for (let i = 0; i < src.w; i++) { const k = (j * src.w + i) * 3; this.px(x + i, y + j, [src.d[k], src.d[k + 1], src.d[k + 2]]); } }
  /** multiply darken an ellipse (soft actor shadow like the engine's) */
  shade(cx, cy, rx, ry, f = 0.62) { for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) { const nx = (x - cx) / (rx + 0.4), ny = (y - cy) / (ry + 0.4); if (nx * nx + ny * ny <= 1 && x >= 0 && y >= 0 && x < this.w && y < this.h) { const i = (y * this.w + x) * 3; this.d[i] *= f; this.d[i + 1] *= f; this.d[i + 2] *= f; } } }
  scaled(z) { const o = new Img(this.w * z, this.h * z); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const k = ((y / z | 0) * this.w + (x / z | 0)) * 3, i = (y * o.w + x) * 3; o.d[i] = this.d[k]; o.d[i + 1] = this.d[k + 1]; o.d[i + 2] = this.d[k + 2]; } return o; }
  save(file) { const raw = Buffer.alloc((this.w * 3 + 1) * this.h); for (let y = 0; y < this.h; y++) { raw[y * (this.w * 3 + 1)] = 0; Buffer.from(this.d.buffer, y * this.w * 3, this.w * 3).copy(raw, y * (this.w * 3 + 1) + 1); }
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(this.w, 0); ihdr.writeUInt32BE(this.h, 4); ihdr[8] = 8; ihdr[9] = 2;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); console.log('saved', file, this.w + 'x' + this.h); }
}
export function hexRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

// ---- checked parts and sprite records ------------------------------------------------------------------
/** hand-drawn part with a checked row width */
export function PW(w, s) { const g = P(s); g.forEach((r, i) => { if (r.length !== w) throw new Error(`part row ${i} is ${r.length} wide, expected ${w}: "${r}"`); }); return g; }
/** sprite record; checks every frame is exactly w x h */
export function prop(w, h, ax, ay, solid, anims) { const o = { w, h, ax, ay }; if (solid) o.solid = solid; o.anims = anims;
  for (const [an, a] of Object.entries(anims)) a.frames.forEach((g, i) => { if (g.length !== h || g.some(r => r.length !== w)) throw new Error(`frame ${an}[${i}] is ${g[0].length}x${g.length}, expected ${w}x${h}`); });
  return o; }
