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
    let band = dep < 1.3 ? 0 : dep < 2.7 ? 1 : dep < 4.4 ? 2 : 3;
    if (frame === 0) { if (t > 0.62) continue; if (t < 0.12) band = Math.min(3, band + 1); }
    if (frame === 1) { if (t < 0.34) { band = Math.min(3, band + 1); if (band === 3 && ((x + y) & 1)) continue; } if (t < 0.12 && ((x + y) & 1)) continue; }
    if (frame === 2) { if (dep > 2.2 || t < 0.3) continue; if (Math.floor(th / 9) % 2 === 0 && t < 0.8) continue; band = Math.min(3, band + 2); }
    cv.set(x, y, cols[band]);
  }
  for (const [f, x, y, c] of sparks) if (f === frame) cv.set(x, y, c);
  return cv.grid();
}
const S1 = f => crescent({ w: 32, h: 48, ox: 4, oy: 24, Ro: 24, tmax: 7, shift: 9, a0: -64, a1: 62, cols: ['6', 'L', 'Y', 'o'], frame: f,
  sparks: [[0, 27, 30, '6'], [1, 23, 44, '6'], [1, 26, 41, 'L'], [2, 20, 46, 'Y'], [2, 29, 34, 'L']] });
const S2 = f => flipV(crescent({ w: 32, h: 48, ox: 4, oy: 24, Ro: 23, tmax: 6, shift: 7, a0: -70, a1: 56, cols: ['6', 'L', 'Y', 'o'], frame: f,
  sparks: [[0, 26, 31, '6'], [1, 21, 44, '6'], [1, 27, 38, 'L'], [2, 18, 45, 'Y']] }));
const S3 = f => crescent({ w: 40, h: 64, ox: 4, oy: 32, Ro: 31, tmax: 11, shift: 13, a0: -76, a1: 74, cols: ['6', 'L', 'o', 'E'], frame: f,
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

export const SPRITES = {
  slash1: { w: 32, h: 48, ax: 4, ay: 24, anims: { play: anim(40, [S1(0), S1(1), S1(2)], { loop: false }) } },
  slash2: { w: 32, h: 48, ax: 4, ay: 24, anims: { play: anim(40, [S2(0), S2(1), S2(2)], { loop: false }) } },
  slash3: { w: 40, h: 64, ax: 4, ay: 32, anims: { play: anim(50, [S3(0), S3(1), S3(2)], { loop: false }) } },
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
