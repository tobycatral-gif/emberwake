// Shared helpers for the chapter 6 (Undertide) and item-icon generators. Mask drawing + automatic 3-tone shading.
import { Cv } from './lib.mjs';

/** boolean mask w x h */
export const M = (w, h) => Array.from({ length: h }, () => Array(w).fill(false));
export const mset = (m, x, y, v = true) => { x = Math.round(x); y = Math.round(y); if (y >= 0 && y < m.length && x >= 0 && x < m[0].length) m[y][x] = v; };
export const mget = (m, x, y) => y >= 0 && y < m.length && x >= 0 && x < m[0].length && m[y][x];
export function mdisc(m, cx, cy, r, v = true) { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.2) mset(m, x, y, v); return m; }
export function mell(m, cx, cy, rx, ry, v = true) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3); if (nx * nx + ny * ny <= 1) mset(m, x, y, v); } return m; }
export function mrect(m, x, y, w, h, v = true) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) mset(m, x + i, y + j, v); return m; }
/** quadratic bezier stroke; th(t) = radius along the curve */
export function mbez(m, p0, p1, p2, th, steps = 80) { for (let i = 0; i <= steps; i++) { const t = i / steps, u = 1 - t;
  const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]; mdisc(m, x, y, typeof th === 'function' ? th(t) : th); } return m; }
/** straight stroke */
export function mline(m, x0, y0, x1, y1, r) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2) || 1; for (let i = 0; i <= n; i++) mdisc(m, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof r === 'function' ? r(i / n) : r); return m; }
/** polygon fill (even-odd) */
export function mpoly(m, pts, v = true) { const H = m.length, W = m[0].length;
  for (let y = 0; y < H; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
      if ((y0 <= y + 0.5 && y1 > y + 0.5) || (y1 <= y + 0.5 && y0 > y + 0.5)) xs.push(x0 + (y + 0.5 - y0) * (x1 - x0) / (y1 - y0)); }
    xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k] - 0.5); x <= Math.floor(xs[k + 1] - 0.5); x++) if (x >= 0 && x < W) m[y][x] = v; }
  return m; }
export const mflip = m => m.map(r => r.slice().reverse());
/** paint a mask: light on top/left edges, dark on bottom/right edges, mid inside. ramp = [dark, mid, light] */
export function shade(c, m, ramp, ox = 0, oy = 0) { const [d, mid, l] = ramp;
  for (let y = 0; y < m.length; y++) for (let x = 0; x < m[0].length; x++) if (m[y][x]) {
    const lit = !mget(m, x - 1, y) || !mget(m, x, y - 1), shd = !mget(m, x + 1, y) || !mget(m, x, y + 1);
    c.set(x + ox, y + oy, lit && !shd ? l : shd && !lit ? d : mid); }
  return c; }
/** paint a mask with a colour function fn(x,y) */
export function fill(c, m, fn, ox = 0, oy = 0) { for (let y = 0; y < m.length; y++) for (let x = 0; x < m[0].length; x++) if (m[y][x]) c.set(x + ox, y + oy, typeof fn === 'function' ? fn(x, y) : fn); return c; }
/** frost on the top edge of whatever is already painted (pixels whose upper neighbour is empty); chance from fn(x,y) -> bool */
export function rime(c, on = () => true, cols = ['F', 'f']) { const src = c.a.map(r => r.slice());
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (src[y][x] !== '.' && (y === 0 || src[y - 1][x] === '.') && on(x, y)) { c.a[y][x] = cols[0]; if (y + 1 < c.h && src[y + 1][x] !== '.' && on(x + 7, y + 3)) c.a[y + 1][x] = cols[1]; }
  return c; }
/** copy of a canvas */
export function clone(c) { const o = new Cv(c.w, c.h); o.a = c.a.map(r => r.slice()); return o; }
/** draw canvas src onto dst at ox,oy */
export function blit(dst, src, ox = 0, oy = 0) { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) dst.set(x + ox, y + oy, src.a[y][x]); return dst; }
/** list of [x,y,"chars"] marks */
export const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };
