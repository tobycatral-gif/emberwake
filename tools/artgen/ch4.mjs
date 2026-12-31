// The Cinder Vaults (chapter 4 Hollow): tiles. Props, enemies and the boss are in ch4_props.mjs / ch4_mobs.mjs / ch4_boss.mjs.
// Source for src/art/ch4.js (run: node tools/artgen/build_ch45.mjs).
// Ground pair A (base) / a (joints): warm charcoal, dark and quiet, so Kes, the frost-blue Rimed and every flame stay the brightest things.
// Walls are soot-black with a rime line where cap meets face. The only saturated ground colours are the blue bronze and the ember grate.
import { gen, over, overPart, rnd, mod, P, PW } from './c45lib.mjs';
import { PROPS } from './ch4_props.mjs';
import { MOBS } from './ch4_mobs.mjs';
import { BOSS } from './ch4_boss.mjs';
import { CH4_SET } from './ch4_sets.mjs';

// ---- charcoal flagstones: 8x8 setts in a half-offset bond, joints broken so no line runs the whole tile
function flags(seed, jd = 0.5) {
  return gen((x, y) => {
    const row = y >> 3, ry = y & 7, off = row ? 4 : 0, jx = mod(x + off, 8);
    if (ry === 7) return rnd(x, y, seed) < jd ? 'a' : 'A';
    if (jx === 7) return rnd(x, y, seed + 1) < jd ? 'a' : 'A';
    if (rnd(x, y, seed + 2) < 0.012) return 'a';                    // soot pits
    return 'A';
  });
}
const FLOOR = over(flags(3), [[2, 2, '2'], [10, 11, '22'], [13, 4, '2']]);          // a few cool glints of worn stone
const FLOOR_FROST = over(flags(5), [
  [6, 1, 'a'], [7, 2, 'a'], [7, 3, 'aa'], [9, 4, 'a'], [10, 5, 'a'], [10, 6, 'a'], [11, 8, 'aa'], [13, 9, 'a'],     // crack
  [3, 9, '233'], [1, 10, '233f332'], [2, 11, '23f3332'], [3, 12, '2332'],                                           // a thin rime patch
  [11, 2, '232'], [12, 3, '3f2'],
]);
// ---- iron floor plates (main path): one riveted plate per tile, cool slate against the warm charcoal
const PLATE = gen((x, y) => {
  if (x === 15 || y === 15) return '1';
  if (x === 0 || y === 0) return '3';
  const rv = (a, b) => x === a && y === b;
  if (rv(2, 2) || rv(12, 2) || rv(2, 12) || rv(12, 12)) return '3';
  if (rv(3, 3) || rv(13, 3) || rv(3, 13) || rv(13, 13)) return '1';
  // raised tread dashes, two directions
  const tx = mod(x - 4, 4), ty = mod(y - 4, 4);
  if (x >= 4 && x <= 11 && y >= 4 && y <= 11) { if (((x >> 2) + (y >> 2)) % 2 === 0 ? (ty === 1 && tx < 2) : (tx === 1 && ty < 2)) return '3'; }
  return '2';
});
// ---- gantry: iron mesh over the bronze (walkable bridge, works in both directions). Blue glow shows through.
const GANTRY = gen((x, y) => {
  const bx = mod(x, 4), by = mod(y, 4);
  if (bx === 0 && by === 0) return '4';
  if (bx === 0 || by === 0) return '3';
  if (bx === 1 || by === 1) return '1';                              // bar shadow
  return (x * 3 + y * 5) % 7 === 0 ? 'B' : 'b';
});
// ---- ember grate: a low red glow under an iron lattice (walkable)
function grate(f) {
  return gen((x, y) => {
    const bx = mod(x, 4), by = mod(y, 4), cx = x >> 2, cy = y >> 2;
    if (bx === 0 && by === 0) return '2';
    if (bx === 0 || by === 0) return '1';
    const hot = rnd(cx, cy, 41), k = (bx - 1) + (by - 1) * 3, pick = Math.floor(rnd(cx, cy, 42 + f) * 9);
    if (hot < 0.2) return k === pick ? 'o' : k === (pick + 4) % 9 ? 'r' : 'E';
    if (hot < 0.6) return k === pick ? 'E' : 'r';
    return k === pick ? 'r' : 'n';
  });
}
// ---- cinders: flags with a scatter of clinker and two live sparks (walkable decal)
const CINDERS = over(flags(7), [
  [3, 3, 'aa'], [2, 4, 'a1a'], [3, 5, 'a'], [9, 2, 'a'], [10, 3, '1a'], [12, 9, 'aa'], [11, 10, 'a1aa'], [12, 11, 'ar'],
  [5, 11, 'a'], [4, 12, 'aEa'], [5, 13, 'a'], [13, 5, 'r'], [7, 7, 'a'], [8, 6, 'a'],
]);
// ---- cart rails running left-right over the flags (walkable decal)
const RAILS = gen((x, y) => {
  const b = flags(9)[y][x], sl = mod(x, 8);
  if (y === 3 || y === 11) return '3';
  if (y === 4 || y === 12) return '2';
  if (y === 5 || y === 13) return 'a';
  if (sl >= 2 && sl <= 4 && y >= 1 && y <= 14) return sl === 2 && y % 5 === 2 ? 'A' : 'a';      // timber sleepers
  return b;
});
// ---- frost-sheeted flags (walkable)
const FROST = gen((x, y) => {
  const row = y >> 3, ry = y & 7, off = row ? 4 : 0, jx = mod(x + off, 8);
  if (ry === 7 || jx === 7) return rnd(x, y, 6) < 0.5 ? 'B' : 'f';
  if (rnd(x, y, 7) < 0.05) return 'F';
  if (rnd(x, y, 9) < 0.04) return 'B';
  return 'f';
});
const FROST_FLOOR = over(FROST, [[4, 3, 'F'], [3, 4, 'FFF'], [4, 5, 'F'], [12, 11, 'F'], [11, 12, 'FFF'], [12, 13, 'F']]);
// ---- the blue bronze: slow, heavy, glowing. A bright melt with a white-hot vein and dark cooled crusts drifting left to right (3 frames).
function bronze(f) {
  const sh = Math.round(f * 16 / 3);
  const crusts = [[4, 11, 3.3, 1.6, 0], [13, 2, 1.8, 0.9, 1]];           // cx, cy, rx, ry, wobble seed
  const glows = [[10, 6, 3.4, 1.6, 0]];                                   // white-hot pools
  const streaks = [[0, 2, 3], [11, 14, 4]];                               // x, y, length
  const g = gen((x, y) => {
    for (const [cx, cy, rx, ry, k] of crusts) for (const ox of [-16, 0, 16]) for (const oy of [-16, 0, 16]) {
      const wob = ((f + k) % 3) - 1;
      const dx = (x - mod(cx + sh, 16) - ox) / rx, dy = (y - cy - oy - (k === 1 ? wob : 0)) / ry, d = dx * dx + dy * dy + 0.18 * Math.sin(x * 1.9 + y * 2.3 + k);
      if (d <= 0.42) return 'U'; if (d <= 1.1) return 'b'; }
    for (const [cx, cy, rx, ry, k] of glows) for (const ox of [-16, 0, 16]) for (const oy of [-16, 0, 16]) {
      const dx = (x - mod(cx + sh, 16) - ox) / rx, dy = (y - cy - oy) / ry, d = dx * dx + dy * dy + 0.2 * Math.sin(x * 2.1 + y * 1.7 + k + f);
      if (d <= 0.3) return 'F'; if (d <= 1.0) return 'f'; }
    return 'B';
  });
  const marks = [];
  for (const [sx, sy, n] of streaks) { const x0 = mod(sx + sh * 2, 16); marks.push([x0, sy, 'f'.repeat(n)]); if (n > 2) marks.push([x0 + 1, sy, 'F'.repeat(n - 2)]); if (n > 3) marks.push([x0 + 1, sy + 1, 'f'.repeat(n - 3)]); }
  const a = g.map(r => r.split(''));
  for (const [x, y, str] of marks) for (let i = 0; i < str.length; i++) { const xx = mod(x + i, 16), yy = mod(y, 16); if (a[yy][xx] === 'B') a[yy][xx] = str[i]; }
  return a.map(r => r.join(''));
}
// ---- slag heap: fused clinker lumps, a little rime on top, a few live seams between (soft wall)
function slag() {
  const B = [[3, 3, 3.6], [10, 2, 3.0], [14, 8, 3.2], [7, 9, 3.8], [1, 12, 2.6], [12, 14, 2.8], [6, 15, 2.0]];
  return gen((x, y) => {
    let best = 9, bi = 0, bdx = 0, bdy = 0, bd = 0;
    B.forEach(([cx, cy, r], i) => { for (const ox of [-16, 0, 16]) for (const oy of [-16, 0, 16]) { const dx = x - cx - ox, dy = y - cy - oy, d = Math.hypot(dx, dy); if (d - r < best) { best = d - r; bi = i; bdx = dx; bdy = dy; bd = d; } } });
    if (best > 0.3) return (bi === 3 && best < 1.2 && bdy > 0) ? (rnd(x, y, 3) < 0.5 ? 'E' : 'r') : '0';      // gaps: ink, one glowing seam
    const lit = (bdx * 0.6 + bdy * 0.8) / (B[bi][2]);
    if (lit < -0.62) return (bi === 0 || bi === 3) ? 'f' : '3';                                              // rimed or bare top-left
    if (lit < -0.25) return (bi === 0 || bi === 3) ? '3' : '2';
    if (lit > 0.45) return '1';
    return bi % 2 ? 'a' : '2';
  });
}
// ---- vault walls: soot-black cap, dark brick face with a rime line at the top and a shadow at the foot
const WALL_TOP = gen((x, y) => {
  if ((y === 7 || y === 15) && rnd(x, y, 13) < 0.3) return '0';
  if (rnd(x, y, 12) < 0.03) return '2';
  if (rnd(x, y, 14) < 0.03) return '0';
  return '1';
});
const WALL_FACE = gen((x, y) => {
  if (y === 0) return rnd(x, 0, 21) < 0.75 ? 'F' : 'f';                      // rime on the lip
  if (y === 1) return rnd(x, 1, 22) < 0.4 ? 'f' : '3';
  if (y === 2) return rnd(x, 2, 23) < 0.14 ? 'f' : '2';
  if (y === 3 && rnd(x, 2, 23) < 0.14 && rnd(x, 3, 24) < 0.6) return 'f';   // short icicles
  if (y >= 14) return '0';
  const by = y - 3, row = Math.floor(by / 4), ry = mod(by, 4), bx = mod(x + (row % 2 ? 4 : 0), 8);
  if (ry === 3) return '0';                                                  // mortar
  if (bx === 7) return '0';
  const cool = rnd(Math.floor((x + (row % 2 ? 4 : 0)) / 8), row, 25) < 0.3;
  if (ry === 0) return cool ? '2' : 'A';
  return cool ? '1' : 'a';
});
const WALL_PIPE = overPart(WALL_FACE, P(`
  zzzzzzzzzzzzzzzz
  YYYYzLYYYYYYzLYY
  yyyyzyyyyyyyzyyy
  zzzzzzzzzzzzzzzz
  0000.z0FF0z.0000
  .....zYLYz......
  .....zyYyz..F...
  ......zzz...F...
  ...F...f....f...
  ...f............`), 0, 5);
function wallFurnace(f) {
  return overPart(WALL_FACE, P(f ? `
    ...0000000000...
    ..033333333320..
    .03200000000210.
    .020nrErrEErn020
    .020rEoEEoEEr020
    .020EoYooYoEE020
    .020oYLYoLYoE020
    .020101101101020
    .020101101101020
    .0211111111111 0
    .00000000000000.` : `
    ...0000000000...
    ..033333333320..
    .03200000000210.
    .020nrrErrrEn020
    .020rErEEoErr020
    .020EoEooEoEr020
    .020oYoYoYLoE020
    .020101101101020
    .020101101101020
    .0211111111111 0
    .00000000000000.`).map(r => r.replace(' ', '2')), 0, 4);
}
const WALL_VENT = overPart(WALL_FACE, P(`
  ..0000000000..
  .03333333332 .
  .0310101010120
  .0300000000020
  .0310101010120
  .0300000000020
  .0222222222210
  ..0000000000..
  ..F.fF..F.Ff..
  ..f..F..f..F..
  .....f.....f..`).map(r => r.replace(' ', '0')), 1, 3);
// ---- doorway threshold: a dark iron sill
const DOOR = gen((x, y) => {
  const e = Math.min(x, y, 15 - x, 15 - y);
  if (e === 0) return (x + y) % 2 ? 'a' : '1';
  if (e === 1 && (x + y) % 3 === 0) return 'a';
  return '1';
});

// ---- steps and ledge: only seen by the plain tile renderer; the terrain painter (src/art/terrain.js, recipe ch4) draws its own
const STEPS = gen((x, y) => (y & 3) === 3 ? '1' : (y & 3) === 0 ? '4' : rnd(x >> 2, y >> 2, 81) < 0.2 ? '2' : '3');
const LEDGE = gen((x, y) => y === 0 ? 'F' : y === 1 ? '4' : (y & 3) === 3 || mod(x + (y >> 2 & 1) * 4, 8) === 7 ? 'n' : (y & 3) === 0 ? 'R' : 'r');
export const TILES = { ch4: {
  '.': { name: 'vault_floor', solid: false, grid: FLOOR },
  ',': { name: 'vault_floor_frost', solid: false, grid: FLOOR_FROST },
  ':': { name: 'iron_plate', solid: false, grid: PLATE },
  'm': { name: 'gantry', solid: false, grid: GANTRY },
  'g': { name: 'ember_grate', solid: false, grid: grate(0), anim: [grate(1)], ms: 500 },
  'e': { name: 'cinders', solid: false, grid: CINDERS },
  't': { name: 'cart_rails', solid: false, grid: RAILS },
  'F': { name: 'frost_floor', solid: false, grid: FROST_FLOOR },
  'w': { name: 'bronze_channel', solid: true, grid: bronze(0), anim: [bronze(1), bronze(2)], ms: 520 },
  'S': { name: 'slag_heap', solid: true, grid: slag() },
  'X': { name: 'wall_top', solid: true, grid: WALL_TOP },
  'W': { name: 'wall_face', solid: true, grid: WALL_FACE },
  'c': { name: 'wall_pipe', solid: true, grid: WALL_PIPE },
  'v': { name: 'wall_furnace', solid: true, grid: wallFurnace(0), anim: [wallFurnace(1)], ms: 380 },
  'i': { name: 'wall_vent', solid: true, grid: WALL_VENT },
  's': { name: 'iron_steps', solid: false, grid: STEPS },
  'T': { name: 'terrace_ledge', solid: true, grid: LEDGE },
  'D': { name: 'doorway', solid: false, grid: DOOR },
} };
export const SPRITES = { ...PROPS, ...CH4_SET, ...MOBS, ...BOSS };
