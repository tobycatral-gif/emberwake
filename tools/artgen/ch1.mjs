// The Wringing Yards (chapter 1 Hollow): tiles. Props, enemies and the boss are in ch1_props.mjs / ch1_mobs.mjs / ch1_boss.mjs.
// Source for src/art/ch1.js (run: node tools/artgen/build_env.mjs).
// Ground pair J (base) / H (joints): light, cool and quiet so Kes's darker teal coat and the white Rimed both stay readable.
import { gen, over, overPart, rnd, mod, P, PW } from './envlib.mjs';
import { PROPS } from './ch1_props.mjs';
import { MOBS } from './ch1_mobs.mjs';
import { BOSS } from './ch1_boss.mjs';
import { CH1_SET } from './setpieces.mjs';

// ---- wet stone flags: 16x8 slabs in a running bond, broken joints, a couple of wet glints
function court(seed) {
  return gen((x, y) => {
    const row = y >> 3, ry = y & 7, jx = row ? 7 : 15;
    if (ry === 7) return rnd(x, y, seed) < 0.22 ? 'J' : 'H';
    if (x === jx) return (ry === 0 && rnd(x, y, seed + 1) < 0.5) ? 'J' : 'H';
    if (rnd(x, y, seed + 2) < 0.022) return 'H';                 // pitting
    return 'J';
  });
}
const glints = (g, list) => over(g, list);
const COURT = glints(court(1), [[3, 2, 'qq'], [11, 11, 'q']]);
const COURT2 = glints(court(4), [[10, 4, 'q'], [2, 12, 'qq']]);
const COURT3 = glints(court(8), [[5, 10, 'q']]);
const COURT_FROST = over(court(2), [
  [3, 10, 'H'], [4, 11, 'H'], [4, 12, 'HH'], [6, 13, 'H'],                                                // a short crack
  [9, 5, 'FF'], [8, 6, 'FFFFF'], [7, 7, 'FFFFFFF'], [8, 8, 'FFFFf'], [10, 9, 'Ff'], [14, 6, 'F'], [6, 6, 'f'], [13, 8, 'f'],   // rime spreading from a joint
  [1, 2, 'F'], [2, 3, 'f'],
]);
// ---- inlaid path tiles: pale and teal 8px squares with tiny diamonds
const COURT_TILE = gen((x, y) => {
  const sx = x & 7, sy = y & 7, pale = ((x >> 3) + (y >> 3)) % 2 === 0;
  if (sx === 7 || sy === 7) return 'H';
  const dia = Math.abs(sx - 3) + Math.abs(sy - 3);
  if (pale) return dia <= 1 ? 'C' : (sx === 0 && sy === 0) ? 'F' : '5';
  return dia === 0 ? '5' : (sx === 0 && sy === 0) ? 'q' : 'J';
});
// ---- duckboard: horizontal slats over dark wet
const DUCK = gen((x, y) => {
  const ry = y & 3, s = y >> 2;
  if (ry === 3) return (x === 3 || x === 12) ? 'w' : 'c';         // gap (runner shows through)
  if (ry === 0) return rnd(x, s, 3) < 0.7 ? 't' : 'M';
  if (ry === 1 && (x === 3 || x === 12)) return 'w';              // nails over the runners
  if (ry === 2) return rnd(x, s, 5) < 0.25 ? 'W' : 'M';
  return 'M';
});
// ---- puddle on the flags
function puddle(f) {
  return gen((x, y) => {
    const nx = (x - 7.5) / 6.2, ny = (y - 8) / 4.3, d = nx * nx + ny * ny + 0.12 * Math.sin(x * 1.3) * Math.cos(y * 1.1);
    if (d > 1.0) return COURT[y][x] === 'q' ? 'J' : COURT[y][x];
    if (d > 0.74) return ny < -0.2 || nx < -0.6 ? 'H' : 'q';      // rim: shadowed top-left edge, bright far edge
    return 'C';
  }).map((r, y) => { const a = r.split('');
    const put = (x, yy, s) => { if (yy === y) for (let i = 0; i < s.length; i++) if (a[x + i] === 'C') a[x + i] = s[i]; };
    if (f === 0) { put(5, 6, 'qqF'); put(9, 9, 'q'); } else { put(6, 7, 'qFq'); put(10, 10, 'qq'); put(4, 9, 'q'); }
    return a.join(''); });
}
// ---- drain grate
const DRAIN = overPart(court(3), P(`
  ..HHHHHH..
  .H333322H.
  H33111122H
  H31222221H
  H31111112H
  H32222221H
  H31111112H
  H22111112H
  .H222211H.
  ..HHHHHH..`), 3, 3);
// ---- frost-sheeted flags
const FROST = gen((x, y) => {
  const row = y >> 3, ry = y & 7, jx = row ? 7 : 15;
  if (ry === 7 || x === jx) return rnd(x, y, 6) < 0.3 ? 'F' : 'f';                  // the joints show through as a faint blue line
  return 'F';
});
const FROST_FLOOR = over(FROST, [[4, 2, 'f'], [3, 3, 'f.f'], [4, 4, 'f'], [12, 10, 'f'], [11, 11, 'f.f'], [12, 12, 'f'], [9, 4, 'f'], [2, 13, 'f']]);   // two frost stars + specks
// ---- deep wash-pool water with drifting soap flecks
function washWater(f) {
  const g = gen((x, y) => {
    const v = mod(x + y * 5 + f * 2, 16), row = mod(y, 8);
    if (row === 1 && v < 4) return 'C';
    if (row === 5 && v >= 9 && v < 12) return 'C';
    if (row === 3 && v >= 4 && v < 7) return 'k';
    return 'c';
  });
  const flecks = [[3, 3], [11, 7], [7, 12], [14, 14]];
  const marks = [];
  flecks.forEach(([fx, fy], i) => { const p = (f + i) % 3; if (p === 0) marks.push([fx, fy, '6']); else if (p === 1) marks.push([fx + 1, fy, 'F6']); else marks.push([fx + 2, fy + 1, 'q']); });
  return over(g, marks);
}
// ---- suds bank: heaped foam bubbles (soft wall)
function suds(f) {
  // big round puffs on a torus so the tile repeats; each puff is lit top-left with a soft shaded rim, teal light pooling between them
  const B = [[4, 4, 4.3], [12, 3, 3.4], [9, 10, 4.4], [1, 12, 3.3], [15, 13, 2.8], [7, 15.5, 2.2], [15.5, 7.5, 2.0]];
  return gen((x, y) => {
    let best = 9, bi = 0, bdx = 0, bdy = 0, bd = 0;
    B.forEach(([cx, cy, r], i) => { const rr = r + (f ? (i % 2 ? 0.45 : -0.45) : 0);
      for (const ox of [-16, 0, 16]) for (const oy of [-16, 0, 16]) { const dx = x - cx - ox, dy = y - cy - oy, d = Math.hypot(dx, dy); if (d - rr < best) { best = d - rr; bi = i; bdx = dx; bdy = dy; bd = d; } } });
    if (best > 0.6) return 'f';                                                       // deep gap
    if (best > -0.15) return 'q';                                                     // teal light between puffs
    const lit = (bdx * 0.6 + bdy * 0.8) / (bd || 1);
    if (best > -1.3 && lit > 0.15) return '5';                                        // shaded lower-right rim
    if (best < -1.6 && best > -2.6 && lit < -0.55) return 'F';                        // glassy highlight arc
    return '6';
  });
}
// ---- wash-house walls
const WALL_TOP = gen((x, y) => {
  if (rnd(x, y, 12) < 0.03) return 'c';
  if ((y === 7 || y === 15) && rnd(x, y, 13) < 0.25) return 'c';
  return 'k';
});
const WALL_FACE = gen((x, y) => {
  if (y === 0) return '4';
  if (y === 1) return '5';
  if (y <= 7) return ((x === 5 && y > 3 && y < 7) || (x === 12 && y > 2 && y < 5)) ? '5' : '6';   // plaster with two faint stains
  if (y === 8) return 'k';
  if (y === 15) return 'k';
  if (y === 14) return 'c';
  const row = y <= 11 ? 0 : 1, ty = row ? y - 12 : y - 9, tx = mod(x + row * 2, 4);
  if (!row && ty === 2) return 'c';
  if (tx === 3) return 'c';
  if (ty === 0 && tx === 0) return 'q';
  return 'C';
});
const WALL_PIPE = overPart(WALL_FACE, P(`
  nnnnnnnnnnnnnnnn
  oooozooooooozooo
  RRRRyRRRRRRRyRRR
  rrrrzrrrrrrrzrrr
  nnnnnnnnnnnnnnnn
  ......nXXXn.....
  ......nmRmn.....
  .......nRn......
  ......nRRon.....
  ......nrnnn.....
  ......nqn.......
  .......f........`), 0, 2);
const WALL_WINDOW = overPart(WALL_FACE, P(`
  .2222222222.
  23333333332.
  23fF6f2fFf32
  236Ff62Ff632
  23Ff6F26fF32
  23fF6f2fF632
  2333333333 2
  12222222222.
  .F.Ff..F.fF.
  .f..F..f..F.
  ....f.....f.`).map(r => r.replace(' ', '3')), 2, 0);
const ARCH = gen((x, y) => {
  if ((x === 3 || x === 12) && y % 4 !== 3) return 'c';          // worn sill stones, barely visible in the dark
  if (y % 8 === 7 && rnd(x, y, 15) < 0.4) return 'c';
  return 'k';
});

// ---- terrace ledge (the engine paints the real face; this grid is the fallback) and steps between terraces
const LEDGE = gen((x, y) => (y % 7 === 6 || (x + (Math.floor(y / 7) & 1) * 7) % 14 === 13) ? 'k' : y % 7 === 0 ? 'H' : 'c');
const STEPS = gen((x, y) => { const v = y % 5; return v === 0 ? '5' : v === 1 ? (rnd(x, y, 41) < 0.12 ? 'F' : '4') : v === 2 ? 'J' : v === 3 ? 'H' : 'c'; });

export const TILES = { ch1: {
  's': { name: 'steps', solid: false, grid: STEPS },
  'T': { name: 'terrace_ledge', solid: true, grid: LEDGE },
  '.': { name: 'court_floor', solid: false, grid: COURT, variants: [COURT2, COURT3] },
  ',': { name: 'court_floor_frost', solid: false, grid: COURT_FROST },
  ':': { name: 'court_tile', solid: false, grid: COURT_TILE },
  'm': { name: 'duckboard', solid: false, grid: DUCK },
  'o': { name: 'puddle', solid: false, grid: puddle(0), anim: [puddle(1)], ms: 450 },
  'd': { name: 'drain', solid: false, grid: DRAIN },
  'F': { name: 'frost_floor', solid: false, grid: FROST_FLOOR },
  'w': { name: 'wash_water', solid: true, grid: washWater(0), anim: [washWater(1), washWater(2)], ms: 450 },
  'S': { name: 'suds_bank', solid: true, grid: suds(0), anim: [suds(1)], ms: 600 },
  'X': { name: 'wall_top', solid: true, grid: WALL_TOP },
  'W': { name: 'wall_face', solid: true, grid: WALL_FACE },
  'c': { name: 'wall_pipe', solid: true, grid: WALL_PIPE },
  'v': { name: 'wall_window', solid: true, grid: WALL_WINDOW },
  'D': { name: 'archway', solid: false, grid: ARCH },
} };
export const SPRITES = { ...PROPS, ...CH1_SET, ...MOBS, ...BOSS };
