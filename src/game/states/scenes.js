// SIX DROWNED BELLS - full-screen story scenes drawn in code: the long stair (chapter 6 outro) and Saltern relit (ENDING, credits).
// People, houses, lamps, the boat and the quay paving are the game's own art, so new art shows up here without changes.
// Still pictures (sky, city, stonework) are painted once per time of day and cached; only water, lamps, folk and sparks move.
// The dialogue box covers y 167..240, so everything that matters stays above that.
import { sprite } from '../assets.js';
import { G } from '../game.js';
import { W, H, rect, drawSprite, shadow, hexRgb, pal, resolveFrame } from '../../engine/gfx.js';

const spr = (ctx, name, anim, t, x, y, o) => { const s = sprite(name); if (!s.placeholder) drawSprite(ctx, s, s.anims[anim] ? anim : Object.keys(s.anims)[0], t, Math.round(x), Math.round(y), o); };
const mix = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const p = hexRgb(a), q = hexRgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const hash = (x, y = 0, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const cache = {}, still = (key, make) => cache[key] || (cache[key] = make());
/** dithered additive lamp glow, the same look as the map lamps */
function glow(ctx, x, y, r, c = '#f39038', a = 0.5) {
  const m = still(`glow${r}${c}`, () => { const cv = canvas(r * 2 + 1, r * 2 + 1), q = cv.getContext('2d'), im = q.createImageData(cv.width, cv.height), C = hexRgb(c);
    for (let j = 0, k = 0; j <= r * 2; j++) for (let i = 0; i <= r * 2; i++, k += 4) { const d = 1 - Math.hypot(i - r, j - r) / r, v = d <= 0 ? 0 : Math.floor(d * d * 5 + BAYER[(i & 3) + (j & 3) * 4] * 0.9) / 5; im.data[k] = C[0]; im.data[k + 1] = C[1]; im.data[k + 2] = C[2]; im.data[k + 3] = Math.min(1, v) * 150; } q.putImageData(im, 0, 0); return cv; });
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(m, Math.round(x) - r, Math.round(y) - r); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
/** vertical colour bands with dithered seams: stops = [[y, colour], ...] */
function bands(ctx, stops, y0, y1) { const im = ctx.createImageData(W, y1 - y0), D = im.data; for (let y = y0, k = 0; y < y1; y++) for (let x = 0; x < W; x++, k += 4) { let i = 0; while (i < stops.length - 2 && y >= stops[i + 1][0]) i++; const [a, ca] = stops[i], [b, cb] = stops[i + 1], n = 5, f = Math.max(0, Math.min(1, (y - a) / (b - a))), q = Math.min(1, Math.floor(f * n + BAYER[(x & 3) + (y & 3) * 4]) / n), p = hexRgb(ca), r = hexRgb(cb); for (let c = 0; c < 3; c++) D[k + c] = p[c] + (r[c] - p[c]) * q; D[k + 3] = 255; } ctx.putImageData(im, 0, y0); }

// ---------------------------------------------------------------- the long stair
const STEP_W = 20, STEP_H = 8, TOP_LINE = 5;     // the last outro line happens at the stair head
/** the stairwell wall: coursed drowned stone, one tile of it 400 x 192, scrolls without a seam */
const wellWall = () => still('well', () => { const c = canvas(W, 192), x = c.getContext('2d'), im = x.createImageData(W, 192), D = im.data;
  for (let y = 0, k = 0; y < 192; y++) for (let i = 0; i < W; i++, k += 4) { const row = y >> 4, v = y & 15, off = (row & 1) * 20, b = Math.floor((i + off) / 40) % 10, u = (i + off) % 40, h = hash(b, row, 3), t = 1 + (h - 0.5) * 0.34 + (hash(i >> 2, y >> 1, 5) - 0.5) * 0.06; let q = [46, 52, 104]; if (v === 15 || u === 39) q = [20, 19, 48]; else if (v === 0) q = [74, 84, 146]; else if (u === 0) q = [60, 68, 128]; else if (v === 14) q = [36, 40, 86];
    if (h > 0.8 && Math.abs(u - v * 1.3 - 10) < 0.7) q = [24, 24, 58]; for (let n = 0; n < 3; n++) D[k + n] = q[n] * t; D[k + 3] = 255; }
  x.putImageData(im, 0, 0);
  for (let i = 0; i < 26; i++) { const X = Math.floor(hash(i, 1, 9) * W), Y = Math.floor(hash(i, 2, 9) * 184), s = hash(i, 3, 9); if (s < 0.4) { x.fillStyle = pal('F'); x.fillRect(X, Y - (Y & 15), 9, 1); x.fillStyle = pal('f'); for (let j = 0; j < 9; j += 2) x.fillRect(X + j, Y - (Y & 15) + 1, 1, 2 + hash(i, j, 4) * 6); } else if (s < 0.7) { x.fillStyle = pal('c'); for (let j = 0; j < 14; j++) x.fillRect(X + Math.round(Math.sin(j * 0.6 + i) * 1.5), Y + j, 1, 1); } else { x.fillStyle = pal('3'); x.fillRect(X, Y, 3, 3); x.fillStyle = pal('0'); x.fillRect(X + 1, Y + 1, 1, 1); } }
  return c; });
/** Kes climbs with Odile on their back while the sea rises behind; the last line reaches the harbour. */
export function stairScene(ctx, t, i) {
  if (i >= TOP_LINE) { stairHead(ctx, t); return; }
  const up = t * 0.011, wall = wellWall(), oy = Math.floor(up * 0.6) % 192; ctx.drawImage(wall, 0, oy - 192); ctx.drawImage(wall, 0, oy); ctx.drawImage(wall, 0, oy + 192);
  // daylight a long way up; whale ribs hold the shaft open
  glow(ctx, 392, -8, 120, '#93d4ff', 0.6); glow(ctx, 392, -8, 60, '#fff39a', 0.5);
  for (let k = -1; k < 3; k++) { const y = Math.floor(k * 120 + (up * 0.8) % 120); for (let j = 0; j < 180; j++) { const a = j / 179, X = 18 + Math.sin(a * 3.14) * 26 + a * 380, Y = y + 74 - Math.sin(a * 3.14) * 66; rect(ctx, X | 0, Y | 0, 3, 9, '#1a1528'); rect(ctx, X | 0, (Y | 0) + 1, 3, 7, j % 9 ? '#2d2a45' : '#24234a'); rect(ctx, X | 0, (Y | 0) + 1, 3, 2, '#4b4d6b'); } }
  // the Rode, lit all the way up: a pulse of gold climbs it
  for (let k = -1; k < 9; k++) { const y = Math.floor(k * 34 + up % 34), hot = (t / 90 + y) % 150 < 46; rect(ctx, 328, y, 20, 26, '#1a1528'); rect(ctx, 329, y + 1, 18, 24, hot ? '#f7c42e' : '#c2861c'); rect(ctx, 331, y + 3, 14, 20, hot ? '#f39038' : '#6e4416'); rect(ctx, 333, y + 5, 10, 16, '#1a1528'); rect(ctx, 329, y + 1, 18, 1, '#fff39a'); rect(ctx, 329, y + 1, 1, 22, hot ? '#fff39a' : '#f7c42e'); rect(ctx, 334, y + 20, 8, 20, '#1a1528'); rect(ctx, 335, y + 20, 6, 19, hot ? '#f7c42e' : '#c2861c'); rect(ctx, 335, y + 20, 1, 19, '#fff39a'); if (hot) glow(ctx, 338, y + 13, 26, '#f39038', 0.45); }
  // steps rise to the right; the pattern scrolls so the climbers stay in frame
  const s = up % STEP_H, sx = s / STEP_H * STEP_W, kx = 190, ky = 128, n0 = Math.floor(up / STEP_H);
  for (let n = -12; n < 14; n++) {
    const x = Math.round(kx - 8 + n * STEP_W - sx), y = Math.round(ky - n * STEP_H + s), id = n + n0;
    rect(ctx, x, y, STEP_W + 1, H - y, '#2d2a45'); for (let r = 0, yy = y + 9; yy < H; r++, yy += 10) { rect(ctx, x, yy, STEP_W + 1, 1, '#1a1528'); rect(ctx, x, yy + 1, STEP_W + 1, 1, '#3b3340'); if ((r + id) & 1) rect(ctx, x + 8 + Math.floor(hash(id, r) * 6), yy, 1, 10, '#1a1528'); }
    rect(ctx, x - 2, y, STEP_W + 3, 6, '#1a1528'); rect(ctx, x - 2, y, STEP_W + 3, 5, '#747b96'); rect(ctx, x - 2, y, STEP_W + 3, 2, hash(id, 1) < 0.3 ? '#dcf5ff' : '#d5dde6'); rect(ctx, x - 2, y + 4, STEP_W + 3, 1, '#4b4d6b'); if (hash(id, 2) < 0.4) rect(ctx, x + 5, y + 2, 1, 3, '#4b4d6b');
  }
  // warm sea following them up
  const sea = 146 - Math.round(Math.min(14, t / 2200)) + Math.round(Math.sin(t / 900));
  ctx.globalAlpha = 0.8; rect(ctx, 0, sea, W, H - sea, '#1a6a70'); ctx.globalAlpha = 0.35; rect(ctx, 0, sea, W, 9, '#27a69a'); ctx.globalAlpha = 1;
  for (let x = 0; x < W; x += 3) { const q = Math.round(Math.sin(x * 0.09 + t / 420) + Math.sin(x * 0.031 - t / 610)); rect(ctx, x, sea + q, 3, 1, x % 9 ? '#78e2c6' : '#fdfbf0'); }
  for (let k = 0; k < 26; k++) rect(ctx, (k * 53 + Math.floor(t / 80) * (1 + (k & 1))) % (W + 12) - 12, sea + 4 + (k * 7) % 34, 5 + k % 7, 1, k % 3 ? '#27a69a' : '#f7c42e');
  glow(ctx, 338, sea + 10, 40, '#f39038', 0.5); glow(ctx, 110, sea + 14, 60, '#f39038', 0.3);
  for (let k = 0; k < 20; k++) { const q = (t / 40 + k * 31) % 150; rect(ctx, (k * 61 + Math.round(Math.sin(q / 14 + k) * 4) + W) % W, sea - q, q < 60 ? 2 : 1, q < 60 ? 2 : 1, k % 2 ? '#f39038' : '#fff39a'); }
  // Kes, with Odile carried behind the shoulder
  const bob = Math.floor(t / 260) % 2; glow(ctx, kx, ky - 12, 52, '#f39038', 0.8);
  spr(ctx, 'c6_odile_kneel', 'dark', 0, kx - 8, ky - 7 - bob);
  spr(ctx, 'hero', 'walk_right', t * 0.7, kx, ky);
}

// ---------------------------------------------------------------- Saltern: skies, city, quay
// sky: stops from top to horizon. tint multiplies stone and roofs. sea: [near, far, glint]. dark = lamps and windows matter
const SKY = {
  dawn:  { stops: [[0, '#2f55b0'], [26, '#9163d6'], [52, '#f0b088'], [78, '#fff39a']], tint: '#eac4cc', sea: ['#1a6a70', '#568f92', '#ffd9b0'], cloud: '#ffd9b0', night: 0.45, sun: [286, 58] },
  day:   { stops: [[0, '#2f55b0'], [28, '#4c8ae6'], [58, '#93d4ff'], [84, '#dcf5ff']], tint: '#ffffff', sea: ['#1a6a70', '#27a69a', '#dcf5ff'], cloud: '#fdfbf0', night: 0, sun: [300, 20] },
  night: { stops: [[0, '#1a1528'], [30, '#171d4a'], [62, '#24337a'], [90, '#2f55b0']], tint: '#6a72b8', sea: ['#171d4a', '#24337a', '#4c8ae6'], cloud: '#4b4d6b', night: 1, moon: [286, 20] },
  dusk:  { stops: [[0, '#24337a'], [26, '#5a3496'], [48, '#a03478'], [66, '#f39038'], [86, '#f7c42e']], tint: '#dca2a8', sea: ['#1a6a70', '#5a3496', '#f7c42e'], cloud: '#ffb3b8', night: 0.7, sun: [300, 66] },
};
const skyAt = i => (i < 0 || i > 16 ? 'night' : i < 4 ? 'dawn' : i < 8 ? 'day' : i < 12 ? 'night' : 'dusk');
const ROOFS = [['r', 'R', 'o'], ['c', 'H', 'J'], ['h', 'i', 'I'], ['c', 'C', 'q'], ['r', 'R', 'o'], ['2', '3', '4'], ['w', 'W', 'M']], WALLS = [['M', 't', 'T'], ['N', 'V', 'T'], ['t', 'T', '6'], ['d', 's', 'S']];
/** The hill city: three terraces of small houses. A list of rects, so the lit and unlit pictures share one drawing. */
const plan = () => still('plan', () => { const R = [], L = [], r = (x, y, w, h, k) => R.push([Math.round(x), Math.round(y), Math.round(w), Math.round(h), k]);
  const house = (x, b, w, h, s) => { const F = ROOFS[Math.floor(hash(s, 1) * ROOFS.length)], Q = WALLS[Math.floor(hash(s, 2) * WALLS.length)], rh = Math.round(w * 0.34) + 3, y = b - h, gable = hash(s, 3) < 0.38; r(x - 1, y - 1, w + 2, h + 1, 'n'); r(x, y, w, h, Q[1]); r(x, y, 2, h, Q[2]); r(x + w - 4, y, 4, h, Q[0]); r(x, y, w, 2, Q[0]); r(x, b - 3, w, 3, 'N'); r(x, b - 3, w, 1, 'V');
    if (hash(s, 5) < 0.6) { const cx = x + 3 + Math.floor(hash(s, 6) * (w - 9)); r(cx - 1, y - rh - 6, 6, rh + 4, 'n'); r(cx, y - rh - 5, 4, rh + 2, 'N'); r(cx, y - rh - 5, 4, 1, 'T'); }
    for (let j = 0; j <= rh; j++) { const a = gable ? (rh - j) / rh * (w / 2 + 1) : Math.max(0, 4 - j); r(x - 3 + a, y - rh + j, w + 6 - a * 2, 1, 'n'); r(x - 2 + a, y - rh + j, w + 4 - a * 2, 1, j === 0 ? F[2] : j % 3 === 2 ? F[0] : F[1]); if (j % 3 === 0) for (let q = (j & 1) * 2; q < w + 2 - a * 2; q += 4) r(x - 1 + a + q, y - rh + j, 2, 1, F[2]); } r(x - 2, y + 1, w + 4, 1, F[0]);
    const nw = Math.max(1, Math.floor((w - 3) / 8)), nh = h > 19 ? 2 : 1; for (let v = 0; v < nh; v++) for (let i = 0; i < nw; i++) { const wx = x + 3 + i * 8, wy = y + 4 + v * 9; r(wx - 1, wy - 1, 5, 6, 'w'); L.push([wx, wy, hash(s, i * 3 + v, 7)]); if (hash(s, i, 8) < 0.3) { r(wx - 1, wy + 5, 5, 1, 'K'); r(wx, wy + 4, 1, 1, 'P'); } } };
  const tree = (x, b, s) => { for (const [dx, dy, q, k] of [[0, 0, 11, 'v'], [1, -1, 9, 'g'], [2, -4, 7, 'K'], [2, -5, 4, 'G']]) r(x + dx, b - 8 + dy, q, 8, k); if (s & 1) r(x + 4, b - 10, 1, 1, 'o'); };
  const ledge = (y, h, s) => { r(0, y, W, h, 'N'); r(0, y, W, 1, 'T'); r(0, y + 1, W, 1, 'V'); for (let j = 5; j < h; j += 5) r(0, y + j, W, 1, 'A'); for (let j = 2, q = 0; j < h; j += 5, q++) for (let x = (q & 1) * 8 + (s * 5) % 7; x < W; x += 16) r(x, y + j, 1, 3, 'A'); for (let x = 5; x < W; x += 37) if (hash(x, s) < 0.6) { r(x, y + 2, 5, 3 + hash(x, s, 2) * 5, 'g'); r(x + 1, y + 1, 4, 2, 'K'); r(x + 2, y + 1, 1, 1, 'G'); } };
  const steps = (x, y, h) => { r(x - 2, y, 18, h, 'A'); for (let j = 0; j < h; j += 2) { r(x, y + j, 14, 1, 'T'); r(x, y + j + 1, 14, 1, 'N'); } };
  const row = (b, x0, seed, w0, h0) => { let x = x0, i = 0; while (x < W + 6) { const s = seed * 100 + i++, w = w0 + Math.floor(hash(s, 11) * 3) * 6; if (hash(s, 12) < 0.16) { tree(x, b, s); x += 13; continue; } house(x, b, w, h0 + Math.floor(hash(s, 13) * 9), s); x += w + 4 + Math.floor(hash(s, 14) * 4); } };
  row(66, -8, 5, 15, 11); ledge(66, 11, 1); steps(150, 66, 11); row(91, -14, 8, 18, 13); ledge(91, 27, 2); steps(236, 91, 12);
  // the bell tower stands over the middle terrace
  r(196, 22, 20, 70, 'n'); r(197, 23, 18, 68, 'V'); r(197, 23, 4, 68, 'T'); r(209, 23, 6, 68, 'N'); for (let j = 28; j < 90; j += 6) r(197, j, 18, 1, 'A'); r(193, 44, 26, 4, 'n'); r(194, 44, 24, 3, 'V'); r(194, 44, 24, 1, '6'); r(200, 28, 12, 15, '0'); r(203, 32, 6, 8, 'y'); r(202, 38, 8, 3, 'Y'); r(204, 32, 1, 6, 'L'); for (let j = 0; j < 14; j++) { r(205 - j * 0.8, 9 + j, 2 + j * 1.6, 1, j % 3 === 2 ? 'k' : j % 3 ? 'c' : 'H'); } r(202, 1, 8, 9, 'n'); r(203, 2, 6, 7, 'z'); L.push([204, 3, 0]); L.push([204, 58, 0.1]); L.push([204, 72, 0.2]);
  row(118, -4, 13, 22, 15); r(0, 116, W, 5, 'N'); r(0, 116, W, 1, 'T'); r(0, 119, W, 2, 'A'); return { R, L }; });
/** The city as one picture. lit = windows burning (they keep their colour while the stone takes the hour's tint). */
const city = (key, lit) => still(`city${key}${lit}`, () => { const S = SKY[key], c = canvas(W, 124), x = c.getContext('2d'), { R, L } = plan(); for (const [a, b, w, h, k] of R) { x.fillStyle = pal(k); x.fillRect(a, b, w, h); }
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = S.stops[S.stops.length - 1][1]; for (const [y, h, a] of [[0, 66, 0.24], [66, 25, 0.12]]) { x.globalAlpha = a; x.fillRect(0, y, W, h); } x.globalAlpha = 1; tintAtop(x, lit || !S.night ? S.tint : mix(S.tint, '#3b3f78', 0.6), 124);
  for (const [a, b, q] of L) { const on = lit && q < 0.86; x.fillStyle = on ? pal(q > 0.7 ? 'o' : 'Y') : S.night > 0.6 ? pal('u') : pal('2'); x.fillRect(a, b, 3, 4); x.fillStyle = on ? pal('L') : S.night > 0.6 ? pal('U') : pal('f'); x.fillRect(a, b, 2, on ? 2 : 1); } return c; });
function tintAtop(x, c, h) { const im = x.getImageData(0, 0, W, h), D = im.data, q = hexRgb(c); for (let k = 0; k < D.length; k += 4) if (D[k + 3]) for (let n = 0; n < 3; n++) D[k + n] = D[k + n] * q[n] / 255; x.globalCompositeOperation = 'source-over'; x.putImageData(im, 0, 0); }
const skyPic = key => still('sky' + key, () => { const S = SKY[key], c = canvas(W, 130), x = c.getContext('2d'); bands(x, S.stops, 0, 130);
  if (S.sun) { const [a, b] = S.sun; glow(x, a, b, 70, '#f7c42e', 0.6); for (const [r, k] of [[12, '#f7c42e'], [10, '#fff39a'], [6, '#fdfbf0']]) for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); rect(x, a - w, b + j, w * 2, 1, k); } }
  if (S.moon) { const [a, b] = S.moon; glow(x, a, b, 46, '#93d4ff', 0.6); for (let j = -9; j <= 9; j++) { const w = Math.round(Math.sqrt(81 - j * j)); rect(x, a - w, b + j, w * 2, 1, '#dcf5ff'); } for (const [i, j, w] of [[-5, -3, 4], [1, 2, 5], [-3, 5, 3], [3, -5, 2]]) rect(x, a + i, b + j, w, 2, '#93d4ff'); } return c; });
/** the paving is cut from the painted Lamp Quarter itself, with a plain quay as the fallback */
const quayPic = key => still('quay' + key + (townGround() ? 1 : 0), () => { const S = SKY[key], c = canvas(W, H - 142), x = c.getContext('2d'), src = townGround(); rect(x, 0, 0, W, 100, '#8c8072'); if (src) x.drawImage(src, 128, 224, W, 98, 0, 0, W, 98); else for (let r = 0; r < 9; r++) { rect(x, 0, 2 + r * 11, W, 1, '#5a4f5c'); for (let i = 0; i < 14; i++) rect(x, i * 32 + (r & 1) * 16, 3 + r * 11, 1, 10, '#5a4f5c'); }
  tintAtop(x, S.night > 0.9 ? '#8a90d0' : S.night > 0.6 ? '#e2b8bc' : S.night ? '#f0d2d6' : '#ffffff', 98);
  const e = mix('#f4e0b4', S.tint, S.night * 0.7); rect(x, 0, 0, W, 7, '#5a4f5c'); rect(x, 0, 0, W, 1, '#4a1f24'); rect(x, 0, 1, W, 2, e); rect(x, 0, 3, W, 3, mix(e, '#5a4f5c', 0.35)); for (let i = 0; i < W; i += 13) rect(x, i + (hash(i, 4) * 4 | 0), 1, 1, 5, '#5a4f5c'); return c; });
const townGround = () => (G.world && G.world.id === 'town' && G.world.terrain ? G.world.terrain.ground : null);
/** a real house sprite in the hour's light; windows stay lit or go dark */
const framed = (name, key, lit) => still(`f${name}${key}${lit}`, () => { const s = sprite(name), S = SKY[key], c = canvas(s.w, s.h), x = c.getContext('2d'), g = resolveFrame(s.anims.idle.frames[0]), im = x.createImageData(s.w, s.h), T = hexRgb(lit || !S.night ? S.tint : mix(S.tint, '#3b3f78', 0.6));
  for (let j = 0, k = 0; j < s.h; j++) for (let i = 0; i < s.w; i++, k += 4) { let q = g[j][i]; if (q === '.') continue; const pane = q === 'L' || q === 'Y'; if (pane && !lit) q = '2'; const C = hexRgb(pal(q)), keep = pane && lit; for (let n = 0; n < 3; n++) im.data[k + n] = keep ? C[n] : C[n] * T[n] / 255; im.data[k + 3] = 255; } x.putImageData(im, 0, 0); return c; });
const house = (ctx, name, key, lit, x, y, t) => { const s = sprite(name); if (s.placeholder) return; ctx.drawImage(framed(name, key, lit), x - s.ax, y - s.ay); if (lit && SKY[key].night) glow(ctx, x, y - 24, 40, '#f39038', 0.3 * SKY[key].night + 0.03 * Math.sin(t / 300 + x)); };
/** lamps on a line between two points */
function lampLine(ctx, x0, y0, x1, y1, sag, t, on) { const at = u => y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag; for (let x = x0; x <= x1; x++) rect(ctx, x, Math.round(at((x - x0) / (x1 - x0))), 1, 1, '#4a1f24'); const n = Math.round((x1 - x0) / 26); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, X = Math.round(x0 + (x1 - x0) * u + Math.sin(t / 620 + i * 1.3) * 1.4), Y = Math.round(at(u)), C = on ? [['#f39038', '#f7c42e'], ['#27a69a', '#78e2c6'], ['#c2861c', '#fff39a']][i % 3] : ['#4b4d6b', '#747b96']; rect(ctx, X - 3, Y + 2, 7, 8, '#4a1f24'); rect(ctx, X - 2, Y + 3, 5, 6, C[0]); rect(ctx, X - 1, Y + 4, 2, 4, C[1]); if (on) { rect(ctx, X - 1, Y + 5, 1, 2, '#fdfbf0'); glow(ctx, X, Y + 6, 14, '#f39038', 0.45); } } }
function water(ctx, t, S, y0, y1) { for (let y = y0; y < y1; y++) rect(ctx, 0, y, W, 1, mix(S.sea[1], S.sea[0], Math.floor((y - y0) / (y1 - y0) * 6) / 6)); for (let n = 0; n < 46; n++) { const y = y0 + 2 + (n * 11) % (y1 - y0 - 3); rect(ctx, (n * 71 + Math.floor(t / (110 - (y - y0) * 2))) % (W + 12) - 12, y, 3 + n % 6 + ((y - y0) >> 3), 1, n % 4 ? mix(S.sea[1], S.sea[2], 0.35) : S.sea[2]); }
  const q = S.sun || S.moon; for (let y = y0 + 1; y < y1; y += 2) { const w = 5 + (y - y0) * 0.5 + Math.sin(t / 260 + y) * 3; rect(ctx, q[0] - w + Math.sin(t / 400 + y * 0.9) * 3, y, w * 2, 1, y % 4 ? S.sea[2] : '#fdfbf0'); } }
/** One whole moment of Saltern up to the quay's edge. lit = 0..1 share of the city alight, from the left. */
function saltern(ctx, t, key, lit) {
  const S = SKY[key]; ctx.drawImage(skyPic(key), 0, 0);
  if (S.night > 0.5) for (let n = 0; n < 60; n++) { const y = (n * 47 + 5) % 60; if ((Math.floor(t / 500) + n) % 6) { ctx.globalAlpha = (1 - y / 70) * S.night; rect(ctx, (n * 131 + 17) % W, y, n % 11 ? 1 : 2, 1, n % 3 ? '#d5dde6' : '#fff39a'); ctx.globalAlpha = 1; } }
  for (let n = 0; n < 5; n++) { const x = Math.floor((n * 107 + t / 260) % (W + 110) - 80), y = 10 + (n * 13) % 30; ctx.globalAlpha = 0.5; for (const [dx, dy, w, h] of [[0, 4, 58, 3], [8, 1, 36, 4], [16, -2, 18, 4], [-8, 7, 44, 1]]) rect(ctx, x + dx, y + dy, w, h, S.cloud); ctx.globalAlpha = 1; }
  if (S.night < 0.5) for (let n = 0; n < 6; n++) { const x = Math.floor((n * 83 + t / 34) % (W + 40) - 20), y = 24 + (n * 17) % 30 + Math.round(Math.sin(t / 500 + n) * 3), f = Math.floor(t / 160 + n) % 3 - 1; rect(ctx, x - 3, y - f, 3, 1, '#fdfbf0'); rect(ctx, x, y, 1, 1, '#a6aec2'); rect(ctx, x + 1, y - f, 3, 1, '#fdfbf0'); }
  const cut = Math.round(W * lit); if (cut < W) ctx.drawImage(city(key, false), 0, 0); if (cut > 0) ctx.drawImage(city(key, true), 0, 0, cut, 124, 0, 0, cut, 124);
  if (S.night) for (const [x, y, q] of plan().L) if (x < cut && q < 0.3) glow(ctx, x + 1, y + 2, 11, '#f39038', (0.5 + 0.1 * Math.sin(t / 420 + x)) * S.night);
  if (cut > 204) { glow(ctx, 206, 5, 30, '#f7c42e', 0.35 + 0.35 * S.night); rect(ctx, 204, 3, 4, 5, '#fff39a'); }
  water(ctx, t, S, 121, 143); if (S.night) for (let n = 0; n < 22; n++) { const x = n * 19 + 5; if (x > cut) break; for (let y = 122; y < 134; y += 2) rect(ctx, x + Math.round(Math.sin(t / 300 + y + n) * 1.6), y, 2, 1, n % 3 ? '#f39038' : '#f7c42e'); }
}
function stairHead(ctx, t) {
  saltern(ctx, t, 'night', 0); ctx.drawImage(quayPic('night'), 0, 142); house(ctx, 'house_b', 'night', false, 24, 150, t); house(ctx, 'house_c', 'night', false, 384, 150, t);
  // the stair they came up: a kerbed well with warm light and mist at the bottom
  rect(ctx, 82, 147, 54, 40, '#1a1528'); rect(ctx, 83, 148, 52, 39, '#8c8072'); rect(ctx, 83, 148, 52, 1, '#f4e0b4'); rect(ctx, 86, 151, 46, 36, '#1a1528'); for (let k = 0; k < 6; k++) { rect(ctx, 88, 153 + k * 6, 42, 5, mix('#4b4d6b', '#8f3a26', k / 7)); rect(ctx, 88, 153 + k * 6, 42, 1, '#d5dde6'); rect(ctx, 88, 157 + k * 6, 42, 1, '#2d2a45'); } glow(ctx, 109, 168, 40, '#f39038', 0.6);
  for (let k = 0; k < 9; k++) { const q = (t / 50 + k * 17) % 70; rect(ctx, 94 + (k * 23) % 32 + Math.round(Math.sin(q / 9 + k) * 3), 166 - q, 1, 1, k & 1 ? '#fff39a' : '#f39038'); }
  spr(ctx, 'lamp_post', 'idle', 0, 60, 162, { dark: true }); spr(ctx, 'lamp_post', 'idle', 0, 338, 162, { dark: true });
  spr(ctx, 'bench', 'idle', 0, 214, 160); rect(ctx, 204, 148, 20, 7, '#4a1f24'); rect(ctx, 205, 149, 18, 5, '#8f3a26'); rect(ctx, 205, 149, 18, 1, '#f39038'); rect(ctx, 209, 150, 2, 4, '#f7c42e'); rect(ctx, 217, 150, 2, 4, '#f7c42e');   // a dry seat and a blanket
  shadow(ctx, 172, 162, 14, 4); spr(ctx, 'c6_odile_kneel', 'dark', 0, 182, 162); spr(ctx, 'hero', 'idle_right', t, 166, 163);
  spr(ctx, 'ferry', 'idle_down', t, 246, 160); spr(ctx, 'mentor', 'idle_down', t + 300, 272, 156); spr(ctx, 'kid', 'idle_down', t, 296, 162); glow(ctx, 172, 150, 56, '#f39038', 0.75);
  for (let k = 0; k < 2; k++) { const q = (t / 22 + k * 40) % 80, x = 302 + q * 0.4 + Math.sin(q / 7) * 3, y = 140 - q * 0.5; ctx.globalAlpha = Math.min(1, (80 - q) / 30); rect(ctx, x, y, 2, 2, '#fff39a'); rect(ctx, x + 1, y - 4, 1, 4, '#fff39a'); ctx.globalAlpha = 1; }
}
const FOLK = [['mentor', 62], ['kid', 82], ['official', 110], ['smith', 136], ['shop', 162], ['rival', 244], ['ferry', 270], ['hero', 306], ['odile', 328]];
const WHO = { Vess: 'official', Tavi: 'rival', Odile: 'odile', Kes: 'hero', Dunna: 'shop' };
/** Saltern over the ENDING lines. s = { t, i, prev, since } : line index, the one before it, ms since it changed; who = speaker. */
export function salternScene(ctx, s, who) {
  const { t, i } = s, dark = i >= 9 && i <= 11, moment = (key, n) => {
    const S = SKY[key], street = !(n >= 9 && n <= 11);                         // lines 9 to 11: the nearest streets go dark to help
    const lit = n === 0 ? Math.min(1, t / 5200) : street ? 1 : 0.42; saltern(ctx, t, key, lit);
    const bx = (t / 45) % (W + 120) - 60; spr(ctx, 'boat', 'idle', t, bx, 140 + Math.round(Math.sin(t / 700))); if (S.night) glow(ctx, bx, 130, 22, '#f39038', 0.4); ctx.drawImage(quayPic(key), 0, 142);   // Bram's ferry, behind the quay and the shopfronts
    house(ctx, 'house_b', key, street && lit > 0.05, 20, 152, t); house(ctx, 'house_a', key, street && lit > 0.95, 384, 152, t); lampLine(ctx, 46, 92, 348, 90, 17, t, street && lit > 0.5 && !!S.night); };
  // cross-fade between the hours
  const a = skyAt(s.prev), b = skyAt(i), k = Math.round(Math.min(1, s.since / 1200) * 12) / 12;
  if (a !== b && k < 1) { const c = still('fade', () => canvas(W, H)), x = c.getContext('2d'); moment(a, s.prev); const real = ctx; ctx = x; moment(b, i); ctx = real; ctx.globalAlpha = k; ctx.drawImage(c, 0, 0); ctx.globalAlpha = 1; } else moment(b, i);
  const S = SKY[b];
  for (const x of [34, 188, 216, 352]) { spr(ctx, 'lamp_post', 'idle', t + x * 7, x, 162, dark ? { dark: true } : undefined); if (!dark && S.night) { glow(ctx, x, 128, 34, '#f7c42e', 0.55 * S.night); glow(ctx, x, 162, 30, '#f39038', 0.35 * S.night); } }
  if (dark || i === 13) glow(ctx, 311, 156, 34 + (Math.floor(t / 300) % 2) * 2, '#f39038', 0.9);    // the old lamp, awake while the streets are dark
  for (const [name, x] of FOLK) {
    const talking = WHO[who] === name, hop = talking && s.since < 260 ? Math.round(Math.sin(s.since / 260 * Math.PI) * 3) : 0;
    shadow(ctx, x, 164, 12, 4); spr(ctx, name, 'idle_down', t + x * 13, x, 164 - hop);
  }
}
