// Saltern's Lamp Quarter: tiles + props. Source for src/art/town.js (run: node tools/artgen/build_env.mjs).
// Ground: warm stone N/V (+T sparkle), grass g/K/G, wood w/W/M. No outlines on ground; walls and props are bolder.
import { gen, T16, over, overPart, rnd, mod, Cv, P, ell, ball, stamp, layer, anim, still, shift } from './envlib.mjs';

// ================================================================== TILES
// ---- cobbles: 4 courses of 4px, each stone shaded on its bottom/right (light from top-left)
const COURSES = [[4, 9, 15], [1, 7, 12], [5, 10, 15], [2, 8, 13]];
function cobble(seed) {
  return gen((x, y) => {
    const c = y >> 2, ry = y & 3, b = COURSES[c];
    const edge = b.includes(x);
    if (ry === 3) {                                  // bottom joint, broken here and there so no ruled lines appear
      if (COURSES[(c + 1) & 3].includes(x)) return 'N';
      return rnd(x, y, seed) < 0.30 ? 'V' : 'N';
    }
    if (edge) return (ry === 0 && rnd(x, y, seed + 3) < 0.5) ? 'V' : 'N';
    const left = b.includes(mod(x - 1, 16));
    if (ry === 0 && left && rnd(x, c, seed + 7) < 0.45) return 'T';   // sparkle on a top-left corner
    let si = 0; while (si < 3 && x > b[si]) si++;                     // which stone of the course (wraps)
    if (rnd(si % 3, c, seed + 11) < 0.10) return 't';                 // the odd sun-warmed stone
    return 'V';
  });
}
const COBBLE = cobble(1), COBBLE2 = cobble(5), COBBLE3 = cobble(9);
const COBBLE_MOSS = over(cobble(2), [
  [9, 2, 'O'], [8, 3, 'OKO'], [7, 4, 'OKGKO'], [8, 5, 'OKO'], [10, 6, 'O'],         // moss tuft in a joint
  [2, 9, 'N'], [3, 10, 'N'], [3, 11, 'NN'], [5, 12, 'N'], [6, 13, 'N'],            // crack
  [12, 12, 'O'], [13, 13, 'KO'],
]);
// ---- flagstones: 8px slabs, bevel highlight top-left, joint bottom-right
const FLAG = gen((x, y) => {
  const sx = x & 7, sy = y & 7, id = (x >> 3) + (y >> 3) * 2;
  if (sx === 7 && sy === 7) return 'N';
  if (sx === 7 || sy === 7) return rnd(x, y, 21) < 0.14 ? 'V' : 'N';
  if ((sy === 0 && sx < 6 && rnd(x, y, 22) < 0.75) || (sx === 0 && sy < 5 && sy > 0)) return 'T';
  if (id === 1 && sx === 4 && sy === 4) return 'N';
  if (id === 2 && ((sx === 2 && sy === 5) || (sx === 3 && sy === 4))) return 'N';
  return 'V';
});
// ---- grass
const GRASS_MARKS = [[2, 1, 'G'], [3, 2, 'G'], [11, 2, 'G.G'], [12, 3, 'G'], [6, 5, 'g'], [7, 6, 'G'], [8, 5, 'G'], [14, 7, 'g'], [1, 8, 'G.G'], [2, 9, 'G'],
  [9, 10, 'g'], [10, 11, 'G'], [11, 10, 'G'], [5, 13, 'G'], [4, 12, 'G'], [13, 13, 'g'], [14, 14, 'G'], [15, 13, 'G'], [0, 4, 'g'], [7, 0, 'g'], [3, 6, 'g'], [12, 8, 'g']];
const GRASS = over(gen(() => 'K'), GRASS_MARKS);
const GRASS_FLOWERS = over(GRASS, [                                 // cream and yellow daisies (no pure white on the ground)
  [3, 3, 'T'], [2, 4, 'TYT'], [3, 5, 'T'], [3, 6, 'g'],
  [11, 6, 'Y'], [10, 7, 'YoY'], [11, 8, 'Y'], [11, 9, 'g'],
  [6, 10, 'T'], [5, 11, 'TYT'], [6, 12, 'T'], [6, 13, 'g'],
  [13, 1, 'Y'], [13, 2, 'g'], [14, 11, 'T'], [14, 12, 'g'],
]);
// ---- dock planks: 4 boards of 4px; staggered butt joints with nails
const PLANK_JOINT = [5, 13, 1, 9];
const PLANKS = gen((x, y) => {
  const b = y >> 2, ry = y & 3, j = PLANK_JOINT[b];
  if (ry === 3) return 'w';
  if (x === j) return 'w';
  if (ry === 1 && (x === mod(j - 2, 16) || x === mod(j + 2, 16))) return 'w';
  if (ry === 0) return rnd(x, b, 31) < 0.6 ? 'M' : 'W';
  if (ry === 2 && rnd(x, y, 33) < 0.12) return 'w';
  return 'W';
});
// ---- stairs climbing up-screen: tread (light) with a bright nose, dark riser under it
const STAIRS = gen((x, y) => {
  const ry = y & 3, s = y >> 2;
  if (ry === 3) return 'A';
  if (ry === 2) return 'N';
  if (ry === 0) return 'T';
  return (rnd(x, s, 41) < 0.08) ? 'N' : 'V';
});
// ---- harbour water: 3 frames, slow diagonal glints
function water(f) {
  const g = gen((x, y) => {
    const v = mod(x + y * 3 + f * 2, 16), row = mod(y + (f === 2 ? 1 : 0), 8);
    if ((row === 2 && v < 5) || (row === 6 && v >= 8 && v < 12)) return 'c';      // swell shadows
    return 'C';
  });
  const gl = [[2, 1], [10, 5], [6, 9], [13, 13]];                                 // glints march down-right, out of phase
  const marks = [];
  gl.forEach(([gx, gy], i) => { const p = (f + i) % 3, x = gx + p, y = gy + p;
    if (p === 0) marks.push([x, y, 'qq']); else if (p === 1) marks.push([x - 1, y, 'q6qq']); else marks.push([x + 1, y, 'q']); });
  return over(g, marks);
}
// ---- quay edge: pale lip, wall face down to the water, foam line
function quay(f) {
  return gen((x, y) => {
    if (y === 0) return 'T';
    if (y <= 4) return (x === 7 || x === 15) && y > 1 ? 'N' : 'V';
    if (y === 5) return 'N';
    if (y <= 10) { const off = y <= 7 ? 0 : 4; if (y === 8) return 'a'; return mod(x + off, 8) === 3 ? 'a' : (y === 6 ? 'A' : 'A'); }
    if (y === 11) return mod(x + f * 2, 8) < 5 ? '6' : 'q';
    if (y === 12) return mod(x + f * 2 + 3, 8) < 3 ? '6' : (mod(x + f * 2, 8) < 6 ? 'q' : 'C');
    return (y === 14 && mod(x + f * 3, 16) < 4) ? 'c' : 'C';
  });
}
// ---- terrace retaining wall (front face)
const TERRACE = gen((x, y) => {
  if (y === 0) return 'V';
  if (y >= 14) return y === 15 ? 'a' : (x % 4 === 1 ? 'a' : 'A');
  if (y === 5 || y === 10) return 'A';
  const course = y < 5 ? 0 : y < 10 ? 1 : 2, top = y === 1 || y === 6 || y === 11;
  const jx = course === 1 ? [3, 11] : [7, 15];
  if (jx.includes(x)) return 'A';
  if (top && jx.includes(mod(x - 1, 16))) return 'V';
  if (top && rnd(x, y, 51) < 0.25) return 'V';
  return 'N';
});
// ---- balustrade on a strip of cobble
const BALUSTRADE = (() => {
  const g = COBBLE.map(r => r.split(''));
  for (let x = 0; x < 16; x++) {
    const bx = x & 3;
    g[1][x] = 'A'; g[2][x] = 'T'; g[3][x] = 'V'; g[4][x] = x % 8 === 7 ? 'N' : 'V'; g[5][x] = 'N'; g[6][x] = 'A';
    for (let y = 7; y <= 10; y++) g[y][x] = bx === 0 ? 'a' : bx === 1 ? 'T' : bx === 2 ? 'V' : 'N';
    g[11][x] = 'V'; g[12][x] = 'N'; g[13][x] = 'A'; g[14][x] = rnd(x, 14, 61) < 0.5 ? 'N' : 'A';
  }
  return g.map(r => r.join(''));
})();
// ---- house wall / window / door
const WALL = gen((x, y) => {
  if (y === 12) return 'w';
  if (y === 13) return rnd(x, y, 71) < 0.5 ? 'M' : 'W';
  if (y === 14) return x % 8 === 5 ? 'w' : 'W';
  if (y === 15) return 'n';
  return 'T';
});
const WALL_MARKS = [[2, 3, 'tt'], [10, 7, 'ttt'], [5, 9, 't'], [13, 2, 't']];
const HOUSE_WALL = over(WALL, WALL_MARKS);
const WINDOW = glow => overPart(WALL, P(`
  .wwwwwwwwwwww.
  wcCwYLYwYYYwCc
  wcCwLLYwYLYwCc
  wcqwYLYwYYowCc
  wcCwwwwwwwwwCc
  wcCwYYYwYLYwCc
  wcqwYLowYYYwCc
  wcCwoYowYoowCc
  .wwwwwwwwwwww.
  .MtttttttttttM
  ..wwwwwwwwwww.`).map(r => glow ? r.replace(/L/g, '~').replace(/Y/, 'L').replace(/~/g, 'Y') : r), 1, 1);
const DOOR = overPart(WALL, P(`
  ...wwwwwwww...
  ..wWMMwWMMWw..
  .wWMMWwWMMWMw.
  .wWMWWwWMWWMw.
  .wWMWWwWMWWMw.
  .wWMWWwWMWWMw.
  .wzYWWwWMWyzw.
  .wWMWWwWMWLYw.
  .wWMWWwWMWWMw.
  .wWMWWwWMWWMw.
  .wWMWWwWMWWMw.
  .wWWWWwWWWWWw.
  .wwwwwwwwwwww.
  NTTTTTTTTTTTTN
  ANVVVVVVVVVVNA`), 1, 1);
// ---- roof: scalloped russet tiles, rows run left-right
const ROOF_T = P(`
  oRRRRRRr
  RRRRRRRr
  RRRRRRrn
  rRRRRrrn`);
const roofAt = (x, y) => { const row = y >> 2, off = (row & 1) * 4; return ROOF_T[y & 3][mod(x + off, 8)]; };
const ROOF = gen(roofAt);
const ROOF_EAVE = gen((x, y) => {
  if (y < 8) return roofAt(x, y);
  if (y === 8) return 'n';
  if (y === 9) return x % 4 === 0 ? 'z' : 'y';         // brass gutter
  if (y === 10) return 'z';
  if (y <= 12) return 'M';
  if (y === 13) return (x + y) % 2 ? 'M' : 't';
  return y === 14 ? 't' : ((x % 2) ? 't' : 'T');
});

export const TILES = { town: {
  '.': { name: 'cobble', solid: false, grid: COBBLE, variants: [COBBLE2, COBBLE3] },
  ',': { name: 'cobble_moss', solid: false, grid: COBBLE_MOSS },
  ':': { name: 'flagstone', solid: false, grid: FLAG },
  'g': { name: 'grass', solid: false, grid: GRASS },
  'f': { name: 'grass_flowers', solid: false, grid: GRASS_FLOWERS },
  'p': { name: 'dock_planks', solid: false, grid: PLANKS },
  's': { name: 'stairs', solid: false, grid: STAIRS },
  'w': { name: 'water', solid: true, grid: water(0), anim: [water(1), water(2)], ms: 500 },
  'q': { name: 'quay_edge', solid: true, grid: quay(0), anim: [quay(1)], ms: 500 },
  'T': { name: 'terrace_wall', solid: true, grid: TERRACE },
  'h': { name: 'balustrade', solid: true, grid: BALUSTRADE },
  'B': { name: 'house_wall', solid: true, grid: HOUSE_WALL },
  'W': { name: 'house_window', solid: true, grid: WINDOW(false), anim: [WINDOW(true)], ms: 600 },
  'D': { name: 'house_door', solid: true, grid: DOOR },
  'R': { name: 'roof', solid: true, grid: ROOF },
  'r': { name: 'roof_eave', solid: true, grid: ROOF_EAVE },
} };

// ================================================================== PROPS
import { SPRITES as BASE } from './town_props.mjs'; import { TOWN_SET } from './setpieces.mjs';
export const SPRITES = { ...BASE, ...TOWN_SET };
