// Shared helpers for the chapter 4 / chapter 5 art generators (ch4*.mjs, ch5*.mjs). Builds on envlib.mjs (not edited).
// Source for src/art/ch4.js and src/art/ch5.js: run  node tools/artgen/build_ch45.mjs
export * from './envlib.mjs';
import { Cv, stamp, ell, rnd } from './envlib.mjs';

/** write [x,y,"chars"] marks onto a canvas ('.' / ' ' skipped) */
export const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };
/** thick line (square brush th) */
export function seg(L, x0, y0, x1, y1, th, col) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); L.rect(x - ((th - 1) >> 1), y - ((th - 1) >> 1), th, th, col); } return L; }
/** round brush line: radius r, col may be fn(x,y,t,side) with t 0..1 along and side -1..1 across */
export function limb(L, x0, y0, x1, y1, r0, r1, col) {
  const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 1;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
    let t = ((x - x0) * dx + (y - y0) * dy) / len2; t = Math.max(0, Math.min(1, t));
    const px = x0 + dx * t, py = y0 + dy * t, d = Math.hypot(x - px, y - py), r = r0 + (r1 - r0) * t;
    if (d <= r + 0.25) { const lit = ((x - px) * 0.6 + (y - py) * 0.8) / (r + 0.25); L.set(x, y, typeof col === 'function' ? col(x, y, t, lit) : col); } }
  return L; }
/** 3-tone ramp chooser for limb(): ramp [dark, mid, light] */
export const tone = ramp => (x, y, t, lit) => lit > 0.38 ? ramp[0] : lit < -0.42 ? ramp[2] : ramp[1];
/** filled convex/concave polygon (even-odd scanline). col may be fn(x,y) */
export function poly(c, pts, col) {
  let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) { const xs = []; const yy = y + 0.01;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) c.set(x, y, typeof col === 'function' ? col(x, y) : col); }
  return c; }
/** new layer */
export const lay = (w, h) => new Cv(w, h);
/** stamp a list of pixel marks through a temporary layer with an outline */
export function outlined(dst, w, h, out, fn, opts) { const L = new Cv(w, h); fn(L); stamp(dst, L, out, opts); return dst; }
/** small 4-point sparkle */
export function star(c, x, y, col = 'L', mid = '6') { put(c, [[x, y - 1, col], [x - 1, y, col + mid + col], [x, y + 1, col]]); return c; }
/** recolour a whole canvas in place by map */
export function tint(c, map) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const k = c.a[y][x]; if (map[k]) c.a[y][x] = map[k]; } return c; }
/** frost rime: put F/f on the topmost opaque pixel of chosen columns of layer L (before outlining) */
export function rime(L, x0, x1, seed = 1, dens = 0.6, depth = 1) {
  for (let x = x0; x <= x1; x++) { if (rnd(x, seed, 31) > dens) continue;
    for (let y = 0; y < L.h; y++) if (L.get(x, y) !== '.') { L.set(x, y, 'F'); if (depth > 1 && rnd(x, seed, 32) < 0.5 && L.get(x, y + 1) !== '.') L.set(x, y + 1, 'f'); break; } }
  return L; }
/** icicle hanging from (x,y) n px long */
export function icicle(c, x, y, n) { for (let i = 0; i < n; i++) c.set(x, y + i, i === n - 1 ? 'f' : 'F'); return c; }
/** copy canvas */
export function clone(c) { const d = new Cv(c.w, c.h); d.a = c.a.map(r => r.slice()); return d; }
/** contact shadow ellipse */
export function ground(c, cx, cy, rx, ry, col) { return ell(c, cx, cy, rx, ry, col); }
/** rotate a part (rows) about its centre by deg (nearest neighbour), into a w x h cell centred at (cx,cy) of layer L */
export function rot(L, part, cx, cy, deg) { const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), ph = part.length, pw = part[0].length, R = Math.ceil(Math.hypot(pw, ph) / 2) + 1;
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const sx = Math.round(x * ca + y * sa + (pw - 1) / 2), sy = Math.round(-x * sa + y * ca + (ph - 1) / 2);
    if (sx >= 0 && sy >= 0 && sx < pw && sy < ph) { const k = part[sy][sx]; if (k !== '.' && k !== ' ') L.set(Math.round(cx + x), Math.round(cy + y), k); } }
  return L; }
