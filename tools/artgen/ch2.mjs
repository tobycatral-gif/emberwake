// The Glasshouse Reef (chapter 2 Hollow): tiles. Props, enemies and the boss are in ch2_props.mjs / ch2_mobs.mjs / ch2_boss.mjs.
// Source for src/art/ch2.js (run: node tools/artgen/build_ch23.mjs).
// Ground: K moss with g tufts (one ramp step). Walls: night-dark glass in black iron. Accents: lemon Y, frost f F.
import { gen, over, overPart, rnd, mod, P, PW, tile } from './c23lib.mjs';
import { PROPS } from './ch2_props.mjs';
import { MOBS } from './ch2_mobs.mjs';
import { BOSS } from './ch2_boss.mjs';
import { SET } from './ch2_set.mjs';

// ---- moss floor: old conservatory flags grown over with moss. K base, broken g joints in a running bond, a few lighter blades.
function moss(seed, tufts, blades) {
  const g = gen((x, y) => {
    const row = y >> 3, ry = y & 7, jx = row ? 7 : 15;
    if (ry === 7) return rnd((x + row * 5) >> 2, row, seed) < 0.4 ? 'g' : 'K';        // joints in short runs, half grown over
    if (x === jx) return rnd(x, y >> 2, seed + 1) < 0.4 ? 'g' : 'K';
    return 'K';
  });
  const m = [];
  for (const [x, y] of tufts) m.push([x, y, 'g'], [x + 1, y + 1, 'g'], [x - 1, y + 1, 'g']);
  for (const [x, y] of blades) m.push([x, y, 'G'], [x, y + 1, 'G']);
  return over(g, m);
}
const MOSS = moss(1, [[3, 2], [11, 12]], [[9, 3], [1, 10], [13, 9], [5, 13]]);
// decal: clover patch with two lemon blossoms and a sliver of glass
const MOSS_BLOOM = over(moss(2, [[12, 3]], [[14, 10], [6, 1]]), [
  [4, 4, 'GG'], [3, 5, 'GlGG'], [4, 6, 'GG'], [6, 5, 'Y'],
  [9, 10, 'GG'], [8, 11, 'GGlG'], [9, 12, 'GG'], [9, 11, 'Y'],
  [12, 6, 'g'], [13, 5, 'g'],
  [2, 13, 'f'], [3, 12, 'f'],
]);
// ---- path: warm brick pavers in a running bond with moss creeping into a few joints
const PATH = over(gen((x, y) => {
  const row = y >> 2, ry = y & 3, bx = mod(x + (row % 2 ? 4 : 0), 8);
  if (ry === 3) return 'N';
  if (bx === 7) return 'N';
  if (ry === 0 && rnd(x >> 1, row, 3) < 0.16) return 'T';       // worn light face
  return 'V';
}), [[7, 3, 'K'], [8, 3, 'g'], [3, 7, 'K'], [12, 11, 'KK'], [15, 15, 'K'], [0, 15, 'g']]);
// ---- planting bed: furrowed soil with seedlings (second walkable surface)
const SOIL = over(gen((x, y) => {
  const ry = y & 3;
  if (ry === 0) return rnd(x, y, 5) < 0.8 ? 'W' : 'w';
  return 'w';
}), [[3, 1, 'G'], [2, 0, 'l'], [4, 0, 'G'], [3, 2, 'g'], [11, 9, 'G'], [10, 8, 'G'], [12, 8, 'l'], [11, 10, 'g'], [13, 2, 'g'], [5, 11, 'g'], [6, 10, 'G']]);
// ---- iron grating walkway over the water: two-pixel bars, water showing between, two runners underneath
const GRATE = gen((x, y) => {
  const ry = y & 3;
  if (ry >= 2) return (x === 3 || x === 12) ? '1' : (ry === 2 ? '1' : 'k');
  if (x === 3 || x === 12) return ry === 0 ? '4' : '3';
  return ry === 0 ? '3' : '2';
});
// ---- shallow tide puddle on the moss (walkable)
function puddle(f) {
  return gen((x, y) => {
    const nx = (x - 7.5) / 6.3, ny = (y - 8) / 4.4, d = nx * nx + ny * ny + 0.12 * Math.sin(x * 1.3) * Math.cos(y * 1.1);
    if (d > 1.0) return 'K';
    if (d > 0.74) return ny < -0.2 || nx < -0.6 ? 'g' : 'C';
    return 'c';
  }).map((r, y) => { const a = r.split('');
    const pt = (x, yy, s) => { if (yy === y) for (let i = 0; i < s.length; i++) if (a[x + i] === 'c') a[x + i] = s[i]; };
    if (f === 0) { pt(5, 6, 'CCq'); pt(9, 9, 'C'); } else { pt(6, 7, 'CqC'); pt(10, 10, 'CC'); pt(4, 9, 'C'); }
    return a.join(''); });
}
// ---- fallen glass: looks sharp, walks fine
const SHARDS = over(MOSS, [
  [3, 2, 'K'], [2, 3, 'K'], [4, 3, 'K'], [11, 12, 'K'], [10, 13, 'K'], [12, 13, 'K'],
  [2, 3, 'fF'], [2, 4, 'BfF'], [3, 5, 'Bf'], [4, 6, 'B'],
  [10, 3, 'fF'], [9, 4, 'BfF'], [9, 5, 'BB'],
  [6, 10, 'FF'], [5, 11, 'BffF'], [6, 12, 'BB'],
  [12, 11, 'F'], [12, 12, 'fF'], [13, 13, 'Bf'],
  [14, 6, 'f'], [1, 12, 'f'], [8, 14, 'f'],
]);
// ---- reef water: night-dark teal, slow swell lines, drifting kelp shadows and a few glints. Impassable.
function reef(f) {
  const g = gen((x, y) => {
    const v = mod(x + y * 5 + f * 2, 16), row = mod(y, 8);
    if (row === 1 && v < 5) return 'c';
    if (row === 5 && v >= 8 && v < 12) return 'c';
    return 'k';
  });
  const m = [];
  // kelp fronds under the surface (sway by frame)
  const s = [0, 1, 0][f], s2 = [1, 0, 0][f];
  m.push([3 + s, 9, 'v'], [4 + s, 10, 'vg'], [4, 11, 'v'], [3 + s2, 12, 'vg'], [3, 13, 'v']);
  m.push([11 + s2, 2, 'gv'], [12, 3, 'v'], [11 + s, 4, 'vg'], [11, 5, 'v']);
  const fl = [[7, 3], [14, 11], [1, 6]];
  fl.forEach(([fx, fy], i) => { const p = (f + i) % 3; if (p === 0) m.push([fx, fy, 'q']); else if (p === 1) m.push([fx + 1, fy, 'C']); });
  return over(g, m);
}
// ---- hedge: clipped box hedge, lit top, shaded front. Soft wall.
const HEDGE = gen((x, y) => {
  const sx = mod(x + ((y >> 2) % 2 ? 2 : 0), 4), sy = y & 3;
  if (y >= 14) return rnd(x, y, 3) < 0.25 ? 'g' : 'v';
  if (y >= 11) return (sx === 0 && sy === 0) ? 'K' : (sx === 2 && sy === 2) ? 'v' : 'g';
  if (y === 0) return (sx === 0 || sx === 1) ? 'l' : 'G';
  if (sy === 0 && sx === 0) return y < 6 ? 'l' : 'G';
  if (sy === 0 && sx === 1) return 'G';
  if (sy === 1 && sx === 0) return 'G';
  if (sy === 3 && sx === 3) return 'g';
  if (sy === 2 && sx === 3) return y > 6 ? 'g' : 'K';
  return y < 3 ? 'G' : 'K';
});
// ---- walls: black iron cap, night-dark glass face on a stone plinth
const WALL_TOP = gen((x, y) => {
  if ((y === 0 || y === 8) && mod(x + (y ? 4 : 0), 8) < 3) return '2';     // plate seams
  return '1';
});
// glazing: opts.plinth (stone base, foot shadow) for the bottom storey; without it the panes run to the tile edge so storeys stack
function face(seed, plinth = true) {
  return gen((x, y) => {
    if (y === 0) return '4';                                       // lit cornice
    if (y === 1) return '2';
    if (y === 2) return '1';
    if (plinth) {
      if (y === 15) return '1';                                    // shadow at the foot
      if (y === 12) return '4';
      if (y > 12) return mod(x + (y === 13 ? 0 : 4), 8) === 7 ? '2' : '3';
    }
    const mx = x & 7;
    if (mx === 0) return '1';                                       // mullions
    if (mx === 1) return '2';
    const px = mx - 2, py = y - 3, d = px + py + ((x >> 3) + seed) % 2 * 3;   // one diagonal reflection per pane
    if (d === 5 || d === 6) return 'c';
    if (d === 9 && py > 5) return 'c';
    return 'k';
  });
}
const WALL_FACE = over(face(0), [[2, 11, 'fF'], [2, 10, 'F'], [15, 11, 'f'], [14, 11, 'F'], [15, 10, 'F'], [10, 11, 'f'], [7, 3, 'F'], [6, 3, 'f'], [7, 4, 'f'], [12, 5, 'C'], [4, 8, 'C']]);
const WALL_UPPER = over(face(4, false), [[2, 15, 'fFf'], [2, 14, 'F'], [15, 15, 'F'], [10, 15, 'f'], [13, 3, 'fF'], [15, 4, 'f'], [5, 6, 'C'], [11, 10, 'C'], [2, 9, '2222'], [10, 9, '222222']]);
// broken pane: the right-hand pane is smashed in, shards still in the frame, cracks running into the next pane
const WALL_BROKEN = over(face(3), [
  [10, 3, '000000'], [10, 4, '000000'], [10, 5, '000000'], [10, 6, '000000'], [10, 7, '000000'], [10, 8, '000000'], [10, 9, '00000'], [11, 10, '000'],
  [10, 3, 'F6'], [15, 3, 'F'], [14, 3, 'f'], [10, 4, 'F'], [15, 4, 'f'], [10, 9, 'F'], [10, 10, 'fF'], [14, 10, 'F6'], [15, 9, 'F'], [15, 8, 'f'], [10, 11, 'ffFFFf'], [12, 3, 'f'],
  [5, 5, 'f'], [6, 6, 'f'], [4, 6, 'f'], [5, 7, 'f'], [5, 8, 'f'], [6, 9, 'f'], [3, 4, 'f'],        // cracks
  [11, 13, 'f'], [13, 12, 'F'], [14, 13, 'f'], [9, 12, 'F'],                                         // glass fallen on the plinth
]);
// kelp grown in through the glazing
const WALL_KELP = over(face(5), [
  [3, 0, 'g'], [3, 1, 'g'], [3, 2, 'gK'], [4, 3, 'gK'], [4, 4, 'vg'], [3, 5, 'gK'], [3, 6, 'vg'], [4, 7, 'gO'], [4, 8, 'vg'], [5, 9, 'gK'], [5, 10, 'vg'], [4, 11, 'g'],
  [11, 1, 'g'], [11, 2, 'vg'], [12, 3, 'gO'], [12, 4, 'vg'], [11, 5, 'gK'], [11, 6, 'vg'], [10, 7, 'gK'], [10, 8, 'gO'], [11, 9, 'vg'], [11, 10, 'gK'], [12, 11, 'g'], [12, 12, 'g'], [13, 13, 'v'],
  [6, 2, 'O'], [14, 5, 'g'], [14, 6, 'O'], [15, 7, 'g'], [6, 6, 'l'], [13, 9, 'l'], [7, 9, 'G'],
  [15, 11, 'f'], [2, 3, 'F'],
]);
// an espaliered lemon branch across the panes
const WALL_LEMON = over(face(7), [
  [0, 6, 'ww'], [2, 5, 'ww'], [4, 5, 'www'], [7, 6, 'www'], [10, 7, 'ww'], [12, 8, 'www'], [15, 8, 'w'],
  [2, 3, 'gK'], [1, 4, 'gKG'], [5, 3, 'KG'], [5, 4, 'gK'], [8, 4, 'gK'], [8, 5, 'KG'], [11, 5, 'gG'], [11, 6, 'gK'], [14, 6, 'KG'], [13, 7, 'gK'],
  [3, 7, 'g'], [6, 7, 'gK'], [9, 8, 'g'], [14, 10, 'gK'],
  [3, 8, 'YL'], [3, 9, 'YY'], [3, 10, 'yy'], [2, 9, 'y'], [5, 9, 'y'],
  [10, 9, 'YL'], [10, 10, 'YY'], [10, 11, 'yy'], [9, 10, 'y'], [12, 10, 'y'],
  [15, 11, 'f'], [6, 10, 'F'],
]);
// an iron rib: riveted column with a bracket under the cornice
const WALL_RIB = overPart(face(2), PW(12, `
  444444444444
  123333333221
  .1233333221.
  ..14332221..
  ..13432221..
  ..14332221..
  ..13432221..
  ..14332221..
  ..13432221..
  ..14332221..
  ..13432221..
  .1233333221.
  124444444221
  123333333221
  123333333221
  111111111111`), 2, 0);
const SILL = gen((x, y) => {
  const e = Math.min(x, y, 15 - x, 15 - y);
  if (e === 0) return (x + y) % 2 ? 'g' : 'v';
  if (e === 1 && (x + y) % 3 === 0) return 'g';
  return 'v';
});

export const TILES = { ch2: {
  '.': tile('moss_floor', false, MOSS),
  ',': tile('moss_bloom', false, MOSS_BLOOM),
  ':': tile('brick_path', false, PATH),
  't': tile('soil_bed', false, SOIL),
  'm': tile('iron_grating', false, GRATE),
  'o': tile('tide_puddle', false, puddle(0), [puddle(1)], 450),
  'x': tile('glass_shards', false, SHARDS),
  's': tile('iron_steps', false, GRATE),            // terrain maps: the recipe paints these five (src/art/terrain.js)
  'T': tile('ledge', true, WALL_UPPER),
  'g': tile('lawn', false, MOSS),
  'F': tile('frost', false, SHARDS),
  'w': tile('reef_water', true, reef(0), [reef(1), reef(2)], 480),
  'h': tile('hedge', true, HEDGE),
  'X': tile('wall_top', true, WALL_TOP),
  'W': tile('wall_glass', true, WALL_FACE),
  'G': tile('wall_glass_upper', true, WALL_UPPER),
  'b': tile('wall_broken', true, WALL_BROKEN),
  'k': tile('wall_kelp', true, WALL_KELP),
  'l': tile('wall_lemon', true, WALL_LEMON),
  'I': tile('wall_rib', true, WALL_RIB),
  'D': tile('door_sill', false, SILL),
} };
export const SPRITES = { ...PROPS, ...SET, ...MOBS, ...BOSS };
