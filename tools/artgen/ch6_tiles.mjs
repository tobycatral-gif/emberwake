// The Undertide (chapter 6 Hollow): tiles. Source for TILES.ch6 in src/art/ch6.js (run: node tools/artgen/build_ch6.mjs).
// Floors are deep blue (u U b) and stay quiet; walls are frosted warm masonry (1 2 N V) so they read in lantern light;
// pools are ink black with frost glints; gold (y Y) appears only on the bell dais inlay and the mooring ring.
import { gen, over, overPart, rnd, mod, P } from './envlib.mjs';

// ---- drowned flagstones: 16x8 slabs, running bond, broken joints
function floor(seed) {
  return gen((x, y) => {
    const row = y >> 3, ry = y & 7, jx = row ? 3 : 10;
    if (ry === 7) return rnd(x, y, seed) < 0.22 ? 'U' : 'u';
    if (x === jx) return (ry === 0 && rnd(x, y, seed + 1) < 0.5) ? 'U' : 'u';
    if (rnd(x, y, seed + 2) < 0.016) return 'b';
    return 'U';
  });
}
const FLOOR = floor(1);
// barnacle: a 3x3 ring with a dark mouth
const BARN = P(`
  .2.
  2u3
  .2.`);
const BARN_BIG = P(`
  .23.
  2uu3
  2uu2
  .22.`);
const FLOOR_DECAL = over(overPart(overPart(floor(4), BARN, 11, 2), BARN_BIG, 4, 9), [
  [2, 3, 'u'], [3, 4, 'u'], [3, 5, 'uu'], [5, 6, 'u'],                 // hairline crack
  [13, 11, 'b'], [14, 12, 'bf'], [12, 13, 'b'], [9, 12, '2'],           // frost fleck and grit
]);
// ---- main path: paler worn setts, 8x8 in a running bond, a few lit edges
const PATH = gen((x, y) => {
  const row = y >> 3, sy = y & 7, sx = mod(x + (row ? 4 : 0), 8), id = (mod(x + (row ? 4 : 0), 16) >> 3) + row * 2;
  if (sy === 7 || sx === 7) return 'U';
  if (sy === 0 && sx < 4 && (id === 0 || id === 3)) return 'B';
  if (sx === 0 && sy < 3 && id === 3) return 'B';
  if (id === 1 && sx === 4 && sy === 4) return 'U';
  if (id === 2 && ((sx === 2 && sy === 3) || (sx === 3 && sy === 4))) return 'U';
  return 'b';
});
// ---- wall cap: slate blocks seen from above
const WALL_TOP = gen((x, y) => {
  const row = y >> 3, ry = y & 7, jx = row ? 4 : 12;
  if (ry === 7) return '1';
  if (x === jx) return '1';
  if (ry === 0 && rnd(x, y, 21) < 0.5) return '3';
  if (x === mod(jx + 1, 16) && ry < 4) return '3';
  if (rnd(x, y, 22) < 0.03) return '1';
  return '2';
});
// ---- wall face: frost lip, three courses of warm stone, wet dark foot
const WALL_FACE = gen((x, y) => {
  if (y === 0) return rnd(x, 0, 31) < 0.3 ? 'f' : 'F';
  if (y === 1) return rnd(x, 1, 32) < 0.28 ? 'f' : 'V';
  if (y === 15) return '1';
  if (y === 14) return '2';
  const c = (y - 2) >> 2, cy = (y - 2) & 3, jx = c === 1 ? 3 : 7;
  if (cy === 3) return '2';
  if (mod(x - jx, 8) === 0) return '2';
  if (c === 0 && cy === 0) return 'V';
  if (c === 2 && cy === 2) return rnd(x, y, 33) < 0.5 ? '2' : 'N';
  if (rnd(x, y, 34) < 0.03) return 'V';
  return 'N';
});
const WALL_ICE = over(WALL_FACE, [
  [0, 0, 'FFFFFFFFFFFFFFFF'], [0, 1, 'FFfFFFFFfFFFFFFf'], [0, 2, 'fFF.fFFf.fFFF.fF'], [1, 3, 'FF..fF...FFf..f'],
  [1, 4, 'Ff...F...FF'], [2, 5, 'F....f...FF'], [2, 6, 'f........Ff'], [10, 7, 'FB'], [10, 8, 'F'], [10, 9, 'f'], [10, 10, 'B'],
  [2, 7, 'B'], [6, 4, 'f'], [6, 5, 'B'], [13, 3, 'F'], [13, 4, 'f'], [13, 5, 'B'], [14, 12, 'f'], [4, 11, 'F'], [5, 12, 'f'],
]);
const WALL_NICHE = over(WALL_FACE, [
  [5, 3, '222222'], [4, 4, '21111112'], [4, 5, '2100001V'], [4, 6, '2100001V'], [4, 7, '2100001V'], [4, 8, '2100001V'],
  [4, 9, '210zz01V'], [4, 10, '21zyYz1V'], [4, 11, '21zyyz1V'], [4, 12, '211zz11V'], [3, 13, '2VVVVVVVV2'], [5, 8, '.f'], [9, 7, 'f'],
]);
const WALL_RING = over(WALL_FACE, [
  [6, 4, 'zzzz'], [6, 5, 'zYyz'], [6, 6, 'zzzz'], [5, 7, 'zy..yz'], [4, 8, 'zy....yz'], [4, 9, 'zY....yz'], [4, 10, 'zy....yz'],
  [5, 11, 'zy..yz'], [6, 12, 'zzzz'], [6, 7, '22'], [5, 8, '2'], [11, 9, '2'], [11, 10, '2'], [10, 11, '2'], [7, 13, '22'],
  [1, 11, '.3.'], [0, 12, '313'], [1, 13, '.3'], [13, 6, '3'], [12, 7, '313'], [13, 8, '3'],
]);
// ---- doorway threshold: a dark worn slab, the same from every side
const DOOR = gen((x, y) => {
  const e = Math.min(x, y, 15 - x, 15 - y);
  if (e === 0) return (x + y) % 5 === 0 ? 'u' : 'U';
  if (e === 1) return 'u';
  if (e === 2 && (x === 2 || y === 2)) return '1';
  if ((x === 6 && y === 9) || (x === 7 && y === 9) || (x === 10 && y === 6)) return 'U';
  return 'u';
});
// ---- black still pool: ink, the faintest ripple, frost glints that wink in turn
function pool(f) {
  const g = gen((x, y) => {
    const v = mod(x - f * 2, 16);
    if (y === 5 && v >= 2 && v < 7) return 'u';                 // a slow sheen: two long dim dashes that slide
    if (y === 12 && v >= 9 && v < 13) return 'u';
    return '0';
  });
  const pts = [[11, 2], [4, 9], [13, 14]], [px, py] = pts[f % 3];
  return over(g, [[px - 1, py, 'ufu'], [px, py - 1, 'u'], [px, py + 1, 'u']]);
}
// ---- drowned terrace steps climbing up-screen: 4 treads a tile
const STEPS = gen((x, y) => {
  const t = y >> 2, ry = y & 3, jx = mod(t * 5 + 3, 16);
  if (ry === 0) return rnd(x, y, 41) < 0.05 ? 'f' : '3';
  if (ry === 3) return '1';
  if (x === jx || x === mod(jx + 9, 16)) return '1';
  if (ry === 1 && rnd(x, y, 42) < 0.08) return '3';
  return '2';
});
// ---- barnacled paving
const BARNACLED = over(overPart(overPart(overPart(overPart(overPart(floor(6), BARN_BIG, 1, 1), BARN, 7, 3), BARN, 12, 0), BARN_BIG, 10, 9), BARN, 3, 11), [
  [6, 0, '2'], [14, 5, '2'], [0, 8, '2'], [7, 12, '2'], [8, 13, '3'], [14, 14, '2'], [5, 6, '2']
]);
// ---- giant chain laid across the floor. dir 0 = running left-right ('c'), 1 = running up-down ('C')
function chain(dir) {
  const base = floor(dir ? 9 : 7);
  return gen((X, Y) => {
    const x = dir ? Y : X, y = dir ? X : Y;                       // along / across
    const lx = dir ? -0.8 : -0.6, ly = dir ? -0.6 : -0.8;         // light direction in (along, across) space; light is top-left on screen
    // edge-on link: a bar through the holes of two flat links, wrapping across the tile seam
    const inBar = (mod(x, 16) >= 8 || mod(x, 16) <= 2) && (y === 7 || y === 8);
    if (inBar) { const lit = dir ? y === 7 : y === 7; return lit ? (rnd(X, Y, 51) < 0.2 ? 'R' : '3') : (rnd(X, Y, 52) < 0.3 ? 'r' : '2'); }
    // flat link: an oval ring
    const nx = (x - 5) / 5.6, ny = (y - 7.5) / 4.3, d = nx * nx + ny * ny, ix = (x - 5) / 3.1, iy = (y - 7.5) / 1.7, di = ix * ix + iy * iy;
    if (d <= 1 && di > 1) { const l = (nx * lx + ny * ly);
      if (rnd(X, Y, 53) < 0.12) return l > 0.2 ? 'R' : 'r';
      return l > 0.45 ? '3' : l < -0.4 ? '1' : '2'; }
    if (di <= 1) return (dir ? X <= 6 : Y <= 6) ? 'u' : 'U';                      // floor in the hole, shaded under the rim
    // contact shadow below / right of the iron
    const sx = dir ? X - 1 : X, sy = dir ? Y : Y - 1, x2 = dir ? sy : sx, y2 = dir ? sx : sy;
    const nx2 = (x2 - 5) / 5.6, ny2 = (y2 - 7.5) / 4.3;
    if (nx2 * nx2 + ny2 * ny2 <= 1) return 'u';
    if ((mod(x2, 16) >= 8 || mod(x2, 16) <= 2) && (y2 === 7 || y2 === 8)) return 'u';
    return base[Y][X];
  });
}
// ---- soft wall: heaped shells (scallop fans, whelks, a few dark mussels), stamped back to front so the heap overlaps downward
const SCALLOP = P(`
  ..TVV..
  .TVNVN.
  TVNVNV2
  VNVNVN2
  .VNVN2.
  ..N22..`);
const SCALLOP_F = P(`
  ..FFV..
  .FVNVN.
  TVNVNV2
  VNVNVN2
  .VNVN2.
  ..N22..`);
const WHELK = P(`
  .TV..
  TVN2.
  VN2V2
  .2VN2
  ..N2.`);
const MUSSEL = P(`
  .33..
  32221
  .211.`);
const SHELLS = (() => {
  let g = gen((x, y) => rnd(x, y, 81) < 0.25 ? '2' : '1');
  const list = [[SCALLOP, 0, -2], [WHELK, 8, -1], [MUSSEL, 12, 1], [SCALLOP_F, 4, 2], [SCALLOP, 11, 3], [WHELK, -1, 5], [MUSSEL, 6, 7], [SCALLOP, 1, 8], [SCALLOP_F, 9, 8], [WHELK, 14, 9], [MUSSEL, 3, 13], [SCALLOP, 6, 11], [WHELK, 12, 13]];
  for (const [part, x, y] of list) { g = over(g, part.map((r, j) => [x + 1, y + j + 1, r.replace(/[^.]/g, '1')])); g = overPart(g, part, x, y); }
  return g;
})();
// ---- rimed paving: frost has filled the joints and crept onto the slabs
const FROST_FLOOR = over(gen((x, y) => {
  const row = y >> 3, ry = y & 7, jx = row ? 3 : 10;
  if (ry === 7 || x === jx) { const r = rnd(x, y, 61); return r < 0.12 ? 'f' : r < 0.5 ? 'B' : 'b'; }
  if ((ry === 0 || ry === 6 || x === mod(jx + 1, 16) || x === mod(jx - 1, 16)) && rnd(x, y, 62) < 0.3) return 'b';
  if (rnd(x, y, 63) < 0.03) return 'b';
  return 'U';
}), [[5, 3, 'B'], [4, 4, 'BfB'], [5, 5, 'B'], [13, 11, 'b'], [12, 12, 'bBb'], [13, 13, 'b']]);
// ---- bell dais: bronze lattice inlaid in the paving
const DAIS = gen((x, y) => {
  const a = mod(x + y, 16), b = mod(x - y, 16), node = (Math.abs(x - 8) + Math.abs(y - 8) <= 1) || ((x === 0 || x === 15) && (y === 0 || y === 15));
  if (Math.abs(x - 7.5) + Math.abs(y - 7.5) <= 2) return (x === 7 && y === 7) ? 'Y' : 'y';
  if ((x <= 1 || x >= 14) && (y <= 1 || y >= 14)) return 'y';
  if (a === 15 || b === 0) return rnd(x, y, 71) < 0.3 ? 'z' : 'y';
  if (rnd(x, y, 72) < 0.016) return 'b';
  return 'U';
});

const T = (name, grid, solid = false, extra = {}) => ({ name, solid, grid, ...extra });
export const TILES = {
  // ground kinds read by the terrain painter (src/art/terrain.js, recipe ch6); the grids are only used by the plain renderer
  'T': T('terrace_ledge', WALL_FACE, true), 'm': T('bone_causeway', STEPS), 'g': T('drowned_moss', FLOOR_DECAL),
  '.': T('flagstone', FLOOR),
  ',': T('flagstone_barnacle', FLOOR_DECAL),
  ':': T('path_setts', PATH),
  'X': T('wall_top', WALL_TOP, true),
  'W': T('wall_face', WALL_FACE, true),
  'I': T('wall_iced', WALL_ICE, true),
  'N': T('wall_niche', WALL_NICHE, true),
  'R': T('wall_ring', WALL_RING, true),
  'D': T('threshold', DOOR),
  'w': T('still_pool', pool(0), true, { ms: 700, anim: [pool(1), pool(2)] }),
  's': T('terrace_steps', STEPS),
  'p': T('barnacled_paving', BARNACLED),
  'c': T('chain_across', chain(0)),
  'C': T('chain_down', chain(1)),
  'S': T('shell_heap', SHELLS, true),
  'F': T('rimed_paving', FROST_FLOOR),
  'G': T('bell_dais', DAIS),
};
