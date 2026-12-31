// Combat and world FX. Source for src/art/fx.js (run tools/artgen/build.mjs fx).
// FX carry no dark outline unless they are pickups or projectiles (those must read on any ground).
import { P, Cv, anim, still, flipV } from './lib.mjs';

// ------------------------------------------------------------------ slash crescents (drawn for facing RIGHT)
// The anchor is the attacker's centre; the engine rotates in 90 degree steps / mirrors about it.
function crescent({ w, h, ox, oy, Ro, tmax, shift, a0, a1, cols, frame, sparks = [] }) {
  const cv = new Cv(w, h), Ri = Ro - tmax + shift, span = a1 - a0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + 0.5 - ox, py = y + 0.5 - oy, d1 = Math.hypot(px, py), d2 = Math.hypot(px + shift, py);
    if (d1 > Ro || d2 < Ri) continue;
    const th = Math.atan2(py, px) * 180 / Math.PI; if (th < a0 || th > a1) continue;
    const t = (th - a0) / span, dep = Ro - d1;
    const q = tmax / 7; let band = dep < 1.5 * q ? 0 : dep < 3 * q ? 1 : dep < 5 * q ? 2 : 3;
    if (frame === 0) { if (t > 0.62) continue; if (t < 0.12) band = Math.min(3, band + 1); }
    if (frame === 1) { if (t < 0.34) { band = Math.min(3, band + 1); if (band === 3 && ((x + y) & 1)) continue; } if (t < 0.12 && ((x + y) & 1)) continue; }
    if (frame === 2) { if (dep > 2.2 || t < 0.3) continue; if (Math.floor(th / 9) % 2 === 0 && t < 0.8) continue; band = Math.min(3, band + 2); }
    cv.set(x, y, cols[band]);
  }
  for (const [f, x, y, c] of sparks) if (f === frame) cv.set(x, y, c);
  return cv.grid();
}
const S1 = f => crescent({ w: 40, h: 60, ox: 4, oy: 30, Ro: 29, tmax: 9, shift: 11, a0: -64, a1: 62, cols: ['6', 'L', 'Y', 'o'], frame: f,
  sparks: [[0, 27, 30, '6'], [1, 23, 44, '6'], [1, 26, 41, 'L'], [2, 20, 46, 'Y'], [2, 29, 34, 'L']] });
const S2 = f => flipV(crescent({ w: 42, h: 64, ox: 4, oy: 32, Ro: 32, tmax: 10, shift: 12, a0: -70, a1: 56, cols: ['6', 'L', 'Y', 'o'], frame: f,
  sparks: [[0, 26, 31, '6'], [1, 21, 44, '6'], [1, 27, 38, 'L'], [2, 18, 45, 'Y']] }));
const S3 = f => crescent({ w: 56, h: 88, ox: 4, oy: 44, Ro: 43, tmax: 17, shift: 19, a0: -76, a1: 74, cols: ['6', 'L', 'o', 'E'], frame: f,
  sparks: [[0, 34, 40, '6'], [0, 37, 36, 'L'], [1, 26, 61, '6'], [1, 31, 57, 'L'], [1, 37, 44, 'Y'], [1, 38, 30, 'L'], [2, 22, 62, 'o'], [2, 36, 50, 'Y'], [2, 38, 22, 'L'], [2, 30, 60, 'E']] });

// ------------------------------------------------------------------ hit spark, poof, level-up
function star(cv, cx, cy, len, diag, core) {
  for (let i = 1; i <= len; i++) { const c = i <= len * 0.4 ? 'L' : i < len ? 'Y' : 'o';
    cv.set(cx + i, cy, c); cv.set(cx - i, cy, c); cv.set(cx, cy + i, c); cv.set(cx, cy - i, c); }
  for (let i = 1; i <= diag; i++) { const c = i < diag ? 'Y' : 'o'; cv.set(cx + i, cy + i, c); cv.set(cx - i, cy - i, c); cv.set(cx + i, cy - i, c); cv.set(cx - i, cy + i, c); }
  cv.rect(cx - core, cy - core, core * 2 + 1, core * 2 + 1, '6');
}
const hit_spark = [
  (() => { const c = new Cv(16, 16); star(c, 8, 8, 3, 1, 1); return c.grid(); })(),
  (() => { const c = new Cv(16, 16); star(c, 8, 8, 7, 4, 1); c.set(7, 7, 'L'); c.set(9, 9, 'L'); c.set(9, 7, 'L'); c.set(7, 9, 'L'); c.set(8, 8, '6'); return c.grid(); })(),
  P(`
    .......o........
    .o.....Y.....o..
    ..Y..........Y..
    ................
    ................
    .......L........
    ......L.L.......
    oY...L...L...Yo.
    ......L.L.......
    .......L........
    ................
    ................
    ..Y..........Y..
    .o.....Y.....o..
    .......o........
    ................`),
];
function blob(cv, cx, cy, r, fill = 'F', shade = 'f') {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.6) cv.set(cx + x, cy + y, (x + y > r * 0.5) ? shade : fill);
  if (r >= 2) cv.set(cx - Math.floor(r / 2), cy - Math.floor(r / 2), '6');
}
function poofFrame(blobs, drops = []) { const c = new Cv(24, 24); for (const b of blobs) blob(c, ...b); c.outline('B'); for (const [x, y, k] of drops) c.set(x, y, k || 'f'); return c.grid(); }
const poof = [
  poofFrame([[12, 13, 4], [9, 11, 3], [15, 12, 3]]),
  poofFrame([[7, 9, 4], [16, 8, 4], [8, 16, 3], [16, 16, 4], [12, 12, 3]], [[3, 4, 'F'], [20, 3, 'F']]),
  poofFrame([[5, 7, 3], [18, 6, 3], [5, 17, 2], [18, 17, 3], [12, 4, 2]], [[12, 12, 'F'], [2, 12, 'f'], [21, 12, 'f'], [11, 19, 'B'], [14, 20, 'f']]),
  poofFrame([[4, 5, 1], [19, 4, 2], [4, 18, 1], [19, 18, 1], [12, 2, 1]], [[8, 9, 'F'], [16, 11, 'F'], [12, 21, 'B'], [9, 22, 'f'], [15, 22, 'f']]),
];
function levelFrame(n) {
  const c = new Cv(40, 40), cx = 20, cy = 24;
  // ground ring under the hero (frames 0-2), light rays fanning upward, rising chevrons, then loose sparkles
  if (n < 3) { const rx = [6, 11, 15][n], ry = [2, 4, 5][n];
    for (let a = 0; a < 96; a++) { const t = a / 96 * Math.PI * 2; c.set(cx + Math.cos(t) * rx, cy + 7 + Math.sin(t) * ry, n === 2 ? (a % 6 < 3 ? 'Y' : '.') : n ? 'Y' : 'L'); } }
  const r0 = [4, 8, 13, 17][n], r1 = [9, 15, 19, 19][n];
  for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8;       // upper half only
    if (n === 3 && k % 2) continue;
    for (let r = r0; r <= r1; r++) { const col = r < r0 + (r1 - r0) * 0.35 ? '6' : r < r0 + (r1 - r0) * 0.7 ? 'L' : 'Y';
      c.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, n === 3 ? 'Y' : col); } }
  const stars = [[[20, 12]], [[8, 8], [31, 12]], [[6, 5], [33, 8], [3, 22], [36, 24], [20, 2]], [[5, 3], [35, 6], [1, 18], [38, 20], [12, 1], [27, 2]]][n];
  for (const [x, y] of stars) { c.set(x, y, '6'); if (n < 3) { c.set(x - 1, y, 'L'); c.set(x + 1, y, 'L'); c.set(x, y - 1, 'L'); c.set(x, y + 1, 'L'); } }
  const ch = P(`..6..\n.6L6.\n6LYL6\nLY.YL`);
  if (n === 1) c.put(ch, 18, 13); if (n === 2) { c.put(ch, 18, 5); c.put(ch, 18, 11); } if (n === 3) c.put(ch, 18, 1);
  return c.grid();
}

// ------------------------------------------------------------------ pickups, shadows, markers
const ember = [
  P(`
    ....r.....
    ...rEr....
    ...rEor...
    ..rEoYr...
    .rEoYYor..
    .rEYLLYEr.
    .rEYL6YEr.
    .rEoYYoEr.
    ..rEEEEr..
    ...rrrr...`),
  P(`
    .....r....
    ....rEr...
    ...roEr...
    ...rYoEr..
    ..roYYoEr.
    .rEYLLYEr.
    .rEY6LYEr.
    .rEoYYoEr.
    ..rEEEEr..
    ...rrrr...`),
];
function ellipse(w, h, c = '0') { const cv = new Cv(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h / 2) / (h / 2); if (dx * dx + dy * dy <= 1.02) cv.set(x, y, c); } return cv.grid(); }
function ring(w, h, c1, c2, phase) { const cv = new Cv(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (x + 0.5 - w / 2) / (w / 2), dy = (y + 0.5 - h / 2) / (h / 2), d = dx * dx + dy * dy;
    const dxi = (x + 0.5 - w / 2) / (w / 2 - 2.2), dyi = (y + 0.5 - h / 2) / (h / 2 - 1.6), di = dxi * dxi + dyi * dyi;
    if (d <= 1.02 && di > 1) { const a = Math.floor((Math.atan2(dy, dx) / Math.PI * 8) + 8 + phase); cv.set(x, y, a % 2 ? c1 : c2); } }
  return cv.grid(); }

// ------------------------------------------------------------------ impact words (chunky outlined comic lettering)
export const FONT = {
  A: P(`.XXXX.\nXXXXXX\nXX..XX\nXX..XX\nXXXXXX\nXXXXXX\nXX..XX\nXX..XX\nXX..XX`),
  B: P(`XXXXX.\nXXXXXX\nXX..XX\nXX..XX\nXXXXX.\nXX..XX\nXX..XX\nXXXXXX\nXXXXX.`),
  C: P(`.XXXXX\nXXXXXX\nXX....\nXX....\nXX....\nXX....\nXX....\nXXXXXX\n.XXXXX`),
  E: P(`XXXXXX\nXXXXXX\nXX....\nXX....\nXXXXX.\nXX....\nXX....\nXXXXXX\nXXXXXX`),
  G: P(`.XXXXX\nXXXXXX\nXX....\nXX....\nXX.XXX\nXX..XX\nXX..XX\nXXXXXX\n.XXXX.`),
  H: P(`XX..XX\nXX..XX\nXX..XX\nXXXXXX\nXXXXXX\nXX..XX\nXX..XX\nXX..XX\nXX..XX`),
  K: P(`XX..XX\nXX..XX\nXX.XX.\nXXXX..\nXXX...\nXXXX..\nXX.XX.\nXX..XX\nXX..XX`),
  M: P(`XX...XX\nXXX.XXX\nXXXXXXX\nXXXXXXX\nXX.X.XX\nXX...XX\nXX...XX\nXX...XX\nXX...XX`),
  N: P(`XX..XX\nXXX.XX\nXXX.XX\nXXXXXX\nXXXXXX\nXX.XXX\nXX.XXX\nXX..XX\nXX..XX`),
  O: P(`.XXXX.\nXXXXXX\nXX..XX\nXX..XX\nXX..XX\nXX..XX\nXX..XX\nXXXXXX\n.XXXX.`),
  R: P(`XXXXX.\nXXXXXX\nXX..XX\nXX..XX\nXXXXX.\nXXXX..\nXX.XX.\nXX..XX\nXX..XX`),
  W: P(`XX...XX\nXX...XX\nXX...XX\nXX...XX\nXX.X.XX\nXXXXXXX\nXXXXXXX\nXXX.XXX\nXX...XX`),
  '!': P(`XX\nXX\nXX\nXX\nXX\nXX\n..\nXX\nXX`),
};
function word(text, ramp, out, jit) {
  const cv = new Cv(40, 16); let total = -1; for (const ch of text) total += FONT[ch][0].length + 1;
  let x = Math.floor((40 - total) / 2);
  [...text].forEach((ch, i) => { const g = FONT[ch], dy = 3 + jit[i % jit.length];
    g.forEach((row, j) => { for (let k = 0; k < row.length; k++) if (row[k] === 'X') cv.set(x + k, dy + j, j < 2 ? ramp[0] : j < 6 ? ramp[1] : ramp[2]); });
    cv.set(x, dy, ramp[1]); x += g[0].length + 1; });
  cv.outline(out, true);
  return cv.grid();
}

// ------------------------------------------------------------------ projectiles (drawn travelling RIGHT where it matters)
const drip = [
  P(`
    ...kk...
    ..kqqk..
    ..kq6k..
    .kq6CCk.
    .kqCCCk.
    .kCCCck.
    ..kcck..
    ...kk...`),
  P(`
    ........
    ...kk...
    ..kqqk..
    .kq6CCk.
    kqq6CCCk
    kqCCCCck
    .kCCcck.
    ..kkkk..`),
];
const quill = [
  P(`
    .11.........
    1551.11.....
    .155155111..
    .1456666600.
    .155155111..
    1551.11.....
    .11.........
    ............`),
  P(`
    ............
    .111.11.....
    155515511...
    .1456666600.
    155515511...
    .111.11.....
    ............
    ............`),
];
const spark = [
  P(`
    ...EE...
    ...oo...
    ..oYYo..
    EoYL6YoE
    EoY6LYoE
    ..oYYo..
    ...oo...
    ...EE...`),
  P(`
    E......E
    .o.oo.o.
    ..oYYo..
    .oY6LYo.
    .oYL6Yo.
    ..oYYo..
    .o.oo.o.
    E......E`),
];
const orb = [
  P(`
    ....bbbb....
    ..bbBffBbb..
    .bBfFFFffBb.
    .bfF66FFffb.
    bBfF66FFffBb
    bBfFFFFfffBb
    bBffFFffffBb
    bBBfffffBBBb
    .bBfffffBBb.
    .bBBBffBBBb.
    ..bbBBBBbb..
    ....bbbb....`),
  P(`
    ....bbbb....
    ..bbBBBBbb..
    .bBBffffBBb.
    .bBfFFFFffb.
    bBffF66FFfBb
    bBfFF66FFfBb
    bBfFFFFFffBb
    bBffFFFfffBb
    .bBfffffBBb.
    .bBBffBBBBb.
    ..bbBBBBbb..
    ....bbbb....`),
];

// ------------------------------------------------------------------ layered impact art (tier 1..3), anchored on the point of contact
// Each burst is a bell-flower: long spikes at uneven angles around a white core, then an open ring of torn petals.
function burst(size, spikes, f, R, seed) {
  const cv = new Cv(size, size), c = (size - 1) / 2, h = i => { const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return v - Math.floor(v); };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const dx = x - c, dy = y - c, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) / 6.2832 + 0.5; let best = 0;
    for (let i = 0; i < spikes; i++) { const at = (i + (h(i) - 0.5) * 0.5) / spikes, len = c * (0.62 + 0.38 * h(i + 20)) * [0.62, 1, 1][f], da = Math.abs(((a - at + 1.5) % 1) - 0.5) * 6.2832, half = (f === 0 ? 0.5 : 0.36) * (1 - d / len) * (0.7 + h(i + 40) * 0.6) + (d < c * 0.2 ? 9 : 0); if (d < len && da < half) best = Math.max(best, 1 - d / len); }
    if (!best) continue; if (f === 2 && d < c * 0.52) continue; if (f === 2 && ((x + y) & 1) && best < 0.2) continue;
    const t = d / c; cv.set(x, y, f === 2 ? (best > 0.25 ? R[2] : R[3]) : t < 0.34 ? R[0] : t < 0.52 ? R[1] : best > 0.16 ? R[2] : R[3]); }
  return cv.grid(); }
const HOT = ['6', 'L', 'Y', 'o'], HOTTER = ['6', 'L', 'o', 'E'], COLD = ['6', 'F', 'f', 'B'];
const burstSheet = (size, n, R, seed, ms) => ({ w: size, h: size, ax: size >> 1, ay: size >> 1, anims: { play: anim(ms, [0, 1, 2].map(f => burst(size, n, f, R, seed)), { loop: false }) } });
// smear: the streak a blow leaves through its target, drawn pointing right
function smear(len, th, f, R) { const cv = new Cv(len, th * 2 + 5), c = th + 2; for (let x = 0; x < len; x++) { const u = x / (len - 1), w = th * Math.pow(Math.sin(3.1416 * Math.pow(u, 1.5)), 0.8) * [1, 0.72, 0.36][f], lo = f === 2 ? 0.35 : f === 1 ? 0.12 : 0; if (u < lo) continue; for (let y = -Math.ceil(w); y <= Math.ceil(w); y++) { const e = Math.abs(y) / (w + 0.01); if (e > 1) continue; if (f && ((x >> 1) + y) % 3 === 0 && u < 0.5) continue; cv.set(x, c + y, e < 0.34 ? R[0] : e < 0.62 ? R[1] : e < 0.86 ? R[2] : R[3]); } } return cv.grid(); }
const smearSheet = (len, th, R) => ({ w: len, h: th * 2 + 5, ax: Math.round(len * 0.42), ay: th + 2, anims: { play: anim(42, [0, 1, 2].map(f => smear(len, th, f, R)), { loop: false }) } });
// lettering: bell-metal capitals. Letters swell toward the middle like a struck bell, lean, and carry a rim light and a cast shadow.
Object.assign(FONT, { D: P(`XXXXX.\nXXXXXX\nXX..XX\nXX..XX\nXX..XX\nXX..XX\nXX..XX\nXXXXXX\nXXXXX.`), L: P(`XX....\nXX....\nXX....\nXX....\nXX....\nXX....\nXX....\nXXXXXX\nXXXXXX`), T: P(`XXXXXX\nXXXXXX\n..XX..\n..XX..\n..XX..\n..XX..\n..XX..\n..XX..\n..XX..`) });
function bigWord(text, R, out, W, H) {
  const cv = new Cv(W, H), base = new Cv(W, H), n = text.length, cell = 15; let x = 0; const xs = [...text].map(ch => { const o = x; x += ch === '!' ? 7 : (ch === 'M' || ch === 'W' ? 16 : 14); return o; }); const x0 = Math.round((W - x) / 2);
  [...text].forEach((ch, i) => { const g = FONT[ch], gw = g[0].length, u = n > 1 ? i / (n - 1) * 2 - 1 : 0, hh = Math.round(20 + 7 * (1 - u * u)), ww = gw * 2 + (ch === '!' ? 1 : 0), yb = Math.round(H / 2 + 11 - (1 - u * u) * 1 + u * -3), dy = yb - hh;
    for (let j = 0; j < hh; j++) for (let k = 0; k < ww; k++) { const sx = Math.min(gw - 1, Math.floor(k / ww * gw)), sy = Math.min(8, Math.floor(j / hh * 9)); if (g[sy][sx] !== 'X') continue; const lean = Math.round((hh - j) * 0.2), px = x0 + xs[i] + k + lean - 2, t = j / hh, up = sy === 0 || g[sy - 1][sx] !== 'X', lf = sx === 0 || g[sy][sx - 1] !== 'X'; base.set(px, dy + j, (up && Math.floor((j - 1) / hh * 9) !== sy) || (lf && k % 2 === 0 && Math.floor((k - 1) / ww * gw) !== sx) ? '6' : t < 0.4 ? R[0] : t < 0.72 ? R[1] : R[2]); } });
  for (let y = 0; y < H; y++) for (let x2 = 0; x2 < W; x2++) if (base.get(x2, y) !== '.') for (let a = -2; a <= 2; a++) for (let b = -2; b <= 3; b++) if (Math.abs(a) + Math.abs(b) < 4) cv.set(x2 + a, y + b, out);
  for (let y = 0; y < H; y++) for (let x2 = 0; x2 < W; x2++) if (base.get(x2, y) !== '.') cv.set(x2, y, base.get(x2, y)); return cv.grid(); }
const big = (t, R, out, W = 96, H = 44) => ({ w: W, h: H, ax: W >> 1, ay: H >> 1, anims: { idle: still(bigWord(t, R, out, W, H)) } });
// dust puff kicked up by heavy blows and dashes
const dust = f => { const c = new Cv(20, 14), r = [3, 4, 3, 2][f], sp = [2, 5, 7, 8][f]; for (const [dx, dy, q] of [[-1, 0, 0], [1, 0, 0], [0, -0.6, 1]]) blob(c, Math.round(10 + dx * sp), Math.round(9 + dy * sp), Math.max(1, r - q), f > 1 ? '5' : '6', f > 1 ? '4' : '5'); return c.grid(); };

export const SPRITES = {
  burst1: burstSheet(33, 7, HOT, 3, 42), burst2: burstSheet(49, 9, HOT, 8, 46), burst3: burstSheet(77, 12, HOTTER, 5, 54), burst_cold: burstSheet(49, 8, COLD, 4, 52),
  smear1: smearSheet(46, 4, HOT), smear2: smearSheet(62, 5, HOT), smear3: smearSheet(92, 8, HOTTER),
  dust: { w: 20, h: 14, ax: 10, ay: 11, anims: { play: anim(70, [0, 1, 2, 3].map(dust), { loop: false }) } },
  big_dong: big('DONG!', ['L', 'Y', 'o'], 'n'), big_clang: big('CLANG!', ['L', 'o', 'E'], 'm', 104), big_thock: big('CRACK!', ['6', 'F', 'f'], 'u', 104), big_krong: big('KRONG!', ['6', 'L', 'Y'], 'n', 108),
  slash1: { w: 40, h: 60, ax: 4, ay: 30, anims: { play: anim(40, [S1(0), S1(1), S1(2)], { loop: false }) } },
  slash2: { w: 42, h: 64, ax: 4, ay: 32, anims: { play: anim(40, [S2(0), S2(1), S2(2)], { loop: false }) } },
  slash3: { w: 56, h: 88, ax: 4, ay: 44, anims: { play: anim(50, [S3(0), S3(1), S3(2)], { loop: false }) } },
  hit_spark: { w: 16, h: 16, ax: 8, ay: 8, anims: { play: anim(45, hit_spark, { loop: false }) } },
  poof: { w: 24, h: 24, ax: 12, ay: 14, anims: { play: anim(70, poof, { loop: false }) } },
  ember: { w: 10, h: 10, ax: 5, ay: 9, anims: { idle: anim(180, ember) } },
  shadow_s: { w: 12, h: 4, ax: 6, ay: 2, anims: { idle: still(ellipse(12, 4)) } },
  shadow_m: { w: 20, h: 6, ax: 10, ay: 3, anims: { idle: still(ellipse(20, 6)) } },
  shadow_l: { w: 44, h: 12, ax: 22, ay: 6, anims: { idle: still(ellipse(44, 12)) } },
  tell_ring: { w: 32, h: 16, ax: 16, ay: 8, anims: { idle: anim(120, [ring(32, 16, 'X', 'p', 0), ring(32, 16, 'X', 'p', 1)]) } },
  word_crack: { w: 40, h: 16, ax: 20, ay: 8, anims: { idle: still(word('CRACK!', ['6', 'L', 'Y'], 'n', [0, 1, 0, -1, 0, 1])) } },
  word_wham: { w: 40, h: 16, ax: 20, ay: 8, anims: { idle: still(word('WHAM!', ['L', 'o', 'E'], 'm', [0, -1, 1, 0, -1])) } },
  word_krong: { w: 40, h: 16, ax: 20, ay: 8, anims: { idle: still(word('KRONG!', ['6', 'F', 'f'], 'u', [1, 0, -1, 0, 1, 0])) } },
  levelup: { w: 40, h: 40, ax: 20, ay: 30, anims: { play: anim(90, [0, 1, 2, 3].map(levelFrame), { loop: false }) } },
  drip: { w: 8, h: 8, ax: 4, ay: 4, anims: { fly: anim(120, drip) } },
  quill: { w: 12, h: 8, ax: 6, ay: 4, anims: { fly: anim(120, quill) } },
  spark: { w: 8, h: 8, ax: 4, ay: 4, anims: { fly: anim(90, spark) } },
  orb: { w: 12, h: 12, ax: 6, ay: 6, anims: { fly: anim(160, orb) } },
};
