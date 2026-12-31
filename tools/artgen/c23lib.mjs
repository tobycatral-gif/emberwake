// Shared helpers for the chapter 2 and 3 art generators (ch2*.mjs, ch3*.mjs). Builds on envlib.mjs.
// The generators are the SOURCE for src/art/ch2.js and src/art/ch3.js. Regenerate with: node tools/artgen/build_ch23.mjs
import { Cv, P, PW, flipH, ROOT, rnd, mod, gen, T16, over, overPart, ell, ball, stamp, layer, shear, shift, recolor, cell, anim, still, prop, writeEnvModule } from './envlib.mjs';
export { Cv, P, PW, flipH, ROOT, rnd, mod, gen, T16, over, overPart, ell, ball, stamp, layer, shear, shift, recolor, cell, anim, still, prop, writeEnvModule };

/** write a list of [x, y, "chars"] onto a canvas ('.' and ' ' are skipped) */
export const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };
export const L = (w, h) => new Cv(w, h);
/** copy a grid into a fresh canvas */
export const from = g => { const c = new Cv(g[0].length, g.length); c.put(g); return c; };

/** thick line (round brush of diameter th) */
export function seg(c, x0, y0, x1, y1, th, col) {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1, r = th / 2;
  for (let i = 0; i <= n; i++) { const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
    if (th <= 1) { c.set(cx, cy, col); continue; }
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.2) c.set(x, y, typeof col === 'function' ? col(x, y, i / n) : col); }
  return c; }
/** quadratic bezier limb, tapering from th0 to th1. col may be fn(x,y,t). Returns the end point and end direction. */
export function limb(c, p0, p1, p2, th0, th1, col) {
  const N = 40; let px = p0[0], py = p0[1];
  for (let i = 1; i <= N; i++) { const t = i / N, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    const x = a * p0[0] + b * p1[0] + d * p2[0], y = a * p0[1] + b * p1[1] + d * p2[1], th = th0 + (th1 - th0) * t;
    seg(c, px, py, x, y, th, typeof col === 'function' ? (xx, yy) => col(xx, yy, t) : col); px = x; py = y; }
  return { x: p2[0], y: p2[1], ang: Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) }; }
/** point on a quadratic bezier */
export const bez = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]];

/** light a layer from the top-left: opaque pixels of colour `mid` with empty above/left become `hi`, with empty below/right become `lo` */
export function bevel(c, mid, hi, lo) {
  const src = c.a.map(r => r.slice()), op = (x, y) => x >= 0 && y >= 0 && x < c.w && y < c.h && src[y][x] !== '.';
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (src[y][x] === mid) {
    if (lo && (!op(x + 1, y) || !op(x, y + 1))) c.a[y][x] = lo; else if (hi && (!op(x - 1, y) || !op(x, y - 1))) c.a[y][x] = hi; }
  return c; }
/** rime: frost on the top edges of a layer. Every opaque pixel with nothing above it turns F (or f by noise); p = coverage 0..1 */
export function rime(c, p = 0.7, seed = 1, cols = ['F', 'f']) {
  const src = c.a.map(r => r.slice());
  for (let x = 0; x < c.w; x++) for (let y = 0; y < c.h; y++) if (src[y][x] !== '.') {
    if ((y === 0 || src[y - 1][x] === '.') && rnd(x, seed, 31) < p) { c.a[y][x] = rnd(x, y, seed) < 0.75 ? cols[0] : cols[1]; if (rnd(x, seed, 7) < 0.3 && y + 1 < c.h && src[y + 1][x] !== '.') c.a[y + 1][x] = cols[1]; }
    break; }
  return c; }
/** four-point sparkle */
export function star(c, x, y, col = 'L', core = '6') { put(c, [[x, y - 1, col], [x - 1, y, col + core + col], [x, y + 1, col]]); return c; }
/** flat contact shadow ellipse painted into the sprite */
export function shade(c, cx, cy, rx, ry, col) { return ell(c, cx, cy, rx, ry, col); }
/** rotate a part (rows) by k quarter turns clockwise */
export function rot90(g, k = 1) { let a = g.map(r => r.padEnd(Math.max(...g.map(q => q.length)), '.')); for (let i = 0; i < mod(k, 4); i++) { const h = a.length, w = a[0].length, o = [];
    for (let x = 0; x < w; x++) { let r = ''; for (let y = h - 1; y >= 0; y--) r += a[y][x]; o.push(r); } a = o; } return a; }
/** draw a part rotated by an arbitrary angle (radians) about its pivot (px,py in part space), landing the pivot on (x,y). Nearest-neighbour. */
export function putRot(c, part, x, y, ang, px = 0, py = 0) {
  const h = part.length, w = Math.max(...part.map(r => r.length)), cs = Math.cos(ang), sn = Math.sin(ang), R = Math.ceil(Math.hypot(w, h)) + 1;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const sx = Math.round(cs * dx + sn * dy + px), sy = Math.round(-sn * dx + cs * dy + py);
    if (sx >= 0 && sy >= 0 && sy < h && sx < part[sy].length) { const ch = part[sy][sx]; if (ch !== '.' && ch !== ' ') c.set(x + dx, y + dy, ch); } }
  return c; }
/** swap colours on a canvas in place */
export function tint(c, map) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (map[c.a[y][x]]) c.a[y][x] = map[c.a[y][x]]; return c; }
/** tile record */
export const tile = (name, solid, grid, anim, ms) => { const t = { name, solid, grid }; if (anim) { t.anim = anim; t.ms = ms; } return t; };
