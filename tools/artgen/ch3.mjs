// The Ledger Stacks (chapter 3 Hollow): tiles. Props, enemies and the boss are in ch3_props.mjs / ch3_mobs.mjs / ch3_boss.mjs.
// Source for src/art/ch3.js (run: node tools/artgen/build_ch23.mjs).
// Ground: M boards with W seams (one ramp step). Walls: cliff-high shelves in n / w. Accents: ink blue u U b, brass y Y, paper T 5.
import { gen, over, overPart, rnd, mod, P, PW, tile } from './c23lib.mjs';
import { PROPS } from './ch3_props.mjs';
import { MOBS } from './ch3_mobs.mjs';
import { BOSS } from './ch3_boss.mjs';
import { SET } from './ch3_set.mjs';

// ---- floorboards: 8px boards, staggered butt joints, a little grain
function boards(seed, grain) {
  return over(gen((x, y) => {
    const row = y >> 3, ry = y & 7;
    if (ry === 7) return 'W';
    return 'M';
  }), grain);
}
const BOARDS = boards(1, [[8, 2, 'tttt'], [12, 4, 'tt'], [1, 10, 'ttt'], [6, 12, 'tttt'], [13, 10, 'tt'], [14, 13, 'W'], [1, 4, 'W']]);
// decal: a dropped page and two ink spots
const BOARDS_SCRAP = boards(2, [[12, 2, 'tt'], [2, 12, 'tt'],
  [4, 3, 'TTTT'], [4, 4, 'TtTT'], [5, 5, 'TTTT'], [5, 6, 'WWWW'], [8, 3, 'W'], [8, 4, 'W'],
  [11, 10, 'U'], [12, 11, 'UU'], [12, 12, 'U'], [9, 13, 'U'], [14, 13, 'b']]);
// ---- path: parchment-pale checker tiles, a small ink diamond in every other one
const LEDGER_TILE = gen((x, y) => {
  const sx = x & 7, sy = y & 7, mark = ((x >> 3) + (y >> 3)) % 2 === 1;
  if (sx === 7 || sy === 7) return 't';
  const dia = Math.abs(sx - 3) + Math.abs(sy - 3);
  if (mark) return dia === 0 ? 'b' : dia === 1 ? 't' : 'T';
  return 'T';
});
// ---- paper snow: a settled drift of loose pages (second walkable surface)
const PAPER = over(gen((x, y) => (rnd(x >> 1, y >> 1, 4) < 0.1 ? 'T' : '5')), [
  [1, 1, 'TTTTT'], [1, 2, 'T44TT'], [1, 3, 'TTTTT'], [2, 4, '44444'], [6, 2, '4'], [6, 3, '4'],
  [9, 5, '55555'], [8, 6, '4'], [9, 9, '44444'], [14, 6, '4'], [14, 7, '4'], [14, 8, '4'], [10, 7, '444'],
  [3, 10, 'TTTT'], [3, 11, 'TTTT'], [3, 12, 'T44T'], [3, 13, 'TTTT'], [4, 14, '4444'], [7, 11, '4'], [7, 12, '4'], [7, 13, '4'],
  [12, 12, 'TTT'], [12, 13, 'TTT'], [13, 14, '444'], [15, 13, '4'],
  [12, 1, 'T'], [0, 7, '4'], [15, 3, 'T'],
]);
// ---- plank bridge over the ink
const BRIDGE = gen((x, y) => {
  const ry = y & 3, s = y >> 2;
  if (ry === 3) return (x === 3 || x === 12) ? 'w' : 'u';
  if (ry === 0) return rnd(x, s, 3) < 0.75 ? 't' : 'M';
  if (ry === 1 && (x === 3 || x === 12)) return 'w';
  if (ry === 2) return rnd(x, s, 5) < 0.3 ? 'w' : 'W';
  return 'M';
});
// ---- brass floor plate (weighing floors, the boss dais)
const BRASS = over(gen((x, y) => {
  if (y === 15 || x === 15) return 'z';
  return 'y';
}), [[2, 2, 'Y'], [12, 2, 'Y'], [2, 12, 'Y'], [12, 12, 'Y'], [3, 3, 'z'], [13, 3, 'z'], [3, 13, 'z'], [13, 13, 'z'], [0, 0, 'YYYYYY'], [0, 1, 'Y'], [0, 2, 'Y']]);
// ---- ink spill on the boards (looks bad, walks fine)
function spill(f) {
  return gen((x, y) => {
    const nx = (x - 7.5) / 6.3, ny = (y - 8) / 4.4, d = nx * nx + ny * ny + 0.16 * Math.sin(x * 1.7) * Math.cos(y * 1.3);
    if (d > 1.0) { if ((x === 1 && y === 3) || (x === 14 && y === 13) || (x === 13 && y === 2)) return 'U'; return BOARDS[y][x]; }
    if (d > 0.74) return ny < -0.2 || nx < -0.6 ? 'u' : 'U';
    return 'U';
  }).map((r, y) => { const a = r.split('');
    const pt = (x, yy, s) => { if (yy === y) for (let i = 0; i < s.length; i++) if (a[x + i] === 'U') a[x + i] = s[i]; };
    pt(4, 8, 'uuuuuuu'); pt(5, 9, 'uuuuu');
    if (f === 0) { pt(5, 6, 'bbB'); pt(10, 9, 'b'); } else { pt(6, 7, 'bBb'); pt(10, 10, 'bb'); }
    return a.join(''); });
}
// ---- ink river: slow, glossy, a page drifting on it. Impassable.
function ink(f) {
  const g = gen((x, y) => {
    const v = mod(x + y * 5 - f * 2, 16), row = mod(y, 8);
    if (row === 2 && v < 5) return 'U';
    if (row === 6 && v >= 8 && v < 12) return 'U';
    return 'u';
  });
  const m = [];
  const fl = [[5, 4], [12, 12], [1, 10]];
  fl.forEach(([fx, fy], i) => { const p = (f + i) % 3; if (p === 0) m.push([fx, fy, 'b']); else if (p === 1) m.push([fx + 1, fy, 'bB']); });
  m.push([9 + f, 7, 't']);                                           // a speck of drifting paper
  return over(g, m);
}
// ---- paper heap: a drift of pages piled against the shelves. Soft wall.
const HEAP = over(gen((x, y) => {
  if (y >= 14) return rnd(x, y, 3) < 0.3 ? 'M' : 'W';
  if (y >= 12) return rnd(x, y, 4) < 0.35 ? 'M' : 't';
  const band = mod(Math.floor((x + Math.floor(y / 3) * 5) / 4), 3);
  if (y % 3 === 2) return band === 0 ? '5' : 't';
  if (y === 0) return band === 2 ? '5' : '6';
  return ['6', '5', 'T'][band];
}), [[2, 4, '44'], [10, 7, '444'], [6, 1, '4'], [13, 10, '44'], [4, 10, 't'], [1, 1, 'F'], [9, 0, 'F'], [14, 3, 'f']]);
// ---- shelves. Each wall face is two shelves of books; faces stack into cliffs.
const SPINES = [['W', 'w'], ['M', 'W'], ['r', 'n'], ['W', 'w'], ['R', 'r'], ['M', 'W'], ['b', 'U'], ['W', 'w'], ['y', 'z'], ['r', 'n'], ['3', '2'], ['M', 'W']];
function shelfRow(seed, tall) {            // -> 16 columns of { c: colour, top: rows trimmed off the top }
  const cols = []; let i = 0;
  while (cols.length < 16) { const w = Math.min(16 - cols.length, rnd(i, seed, 1) < 0.45 ? 3 : 2), sp = SPINES[Math.floor(rnd(i, seed, 2) * SPINES.length)], short = rnd(i, seed, 3) < 0.4 ? 1 : rnd(i, seed, 3) > 0.92 ? 2 : 0;
    const gap = rnd(i, seed, 4) < 0.08;
    for (let k = 0; k < w; k++) cols.push({ c: gap ? 'n' : (k === 0 ? sp[0] : sp[1]), top: short, band: !gap && rnd(i, seed, 5) < 0.3 && k === 0 });
    i++; }
  return cols;
}
function shelf(seed) {
  const A = shelfRow(seed, 6), B = shelfRow(seed + 7, 5);
  return gen((x, y) => {
    if (y === 0) return 't';                                          // lit top lip
    if (y === 1) return 'W';
    if (y === 8) return 'M';
    if (y === 9) return 'w';
    if (y === 15) return 'n';                                         // base board in shadow
    const row = y < 8 ? A[x] : B[x], top = y < 8 ? 2 : 10, ly = y - top;
    if (ly < row.top || (ly === 0 && y < 8)) return 'n';              // shadow under the board above
    if (row.band && ly === row.top + 2) return 'y';
    return row.c;
  });
}
const SHELF = shelf(3);
// scroll rack above, ledgers laid flat below with paper snow settled on them
const SHELF_SCROLLS = over(shelf(11), [
  [0, 2, 'nnnnnnnnnnnnnnnn'], [0, 3, 'nnnnnnnnnnnnnnnn'], [0, 4, 'nnnnnnnnnnnnnnnn'], [0, 5, 'nnnnnnnnnnnnnnnn'], [0, 6, 'nnnnnnnnnnnnnnnn'], [0, 7, 'nnnnnnnnnnnnnnnn'],
  [1, 5, 'TTT.TTT.TTT.TTT'], [1, 6, 'TwT.TwT.TwT.TwT'], [1, 7, 'ttt.ttt.ttt.ttt'],
  [3, 2, 'TTT.TTT.TTT'], [3, 3, 'TwT.TwT.TwT'], [3, 4, 'ttt.ttt.ttt'],
  [0, 10, 'nnnnnnnnnnnnnnnn'], [0, 11, 'nnnnnnnnnnnnnnnn'], [0, 12, 'nnnnnnnnnnnnnnnn'], [0, 13, 'nnnnnnnnnnnnnnnn'], [0, 14, 'nnnnnnnnnnnnnnnn'],
  [1, 13, 'rrrrrrrT'], [1, 14, 'nnnnnnnt'], [2, 11, 'WWWWWWT'], [2, 12, 'wwwwwwt'], [10, 13, 'bbbbbT'], [10, 14, 'UUUUUt'], [10, 11, 'MMMMT'], [10, 12, 'WWWWt'],
  [3, 10, '5665'], [2, 10, '5'], [11, 10, '565'], [12, 9, '6'], [4, 9, '66'],
]);
// card cabinet: four small drawers with brass label frames
const CABINET = gen((x, y) => {
  if (y === 0) return 't';
  if (y === 15) return 'n';
  const dx = x & 7, dy = (y - 1) % 7, r = (y - 1) / 7 | 0;
  if (dx === 0 || dx === 7) return 'w';
  if (dy === 6) return 'w';
  if (dy === 0) return 'M';
  if (dy === 2 && dx >= 2 && dx <= 5) return dx === 2 || dx === 5 ? 'y' : 'T';
  if (dy === 4 && (dx === 3 || dx === 4)) return dx === 3 ? 'Y' : 'y';
  return 'W';
});
// shelf with a rolling ladder against it
const SHELF_LADDER = overPart(shelf(5), P(`
  ...tMn....tMn...
  ...tMn....tMn...
  ...tMttttttMn...
  ...tMnnnnntMn...
  ...tMn....tMn...
  ...tMn....tMn...
  ...tMttttttMn...
  ...tMnnnnntMn...
  ...tMn....tMn...
  ...tMn....tMn...
  ...tMttttttMn...
  ...tMnnnnntMn...
  ...tMn....tMn...
  ...tMn....tMn...
  ...tMttttttMn...
  ...tMnnnnntMn...`), 0, 0);
// the end of a stack: a carved upright with brass bands
const SHELF_END = overPart(shelf(9), PW(12, `
  tttttttttttt
  nMMWWWWWWwwn
  .nMMWWWWwwn.
  ..nMWWWWwn..
  ..nYYYYYyn..
  ..nyyyyyzn..
  ..nMWWWWwn..
  ..nMWtWWwn..
  ..nMWtWWwn..
  ..nMWtWWwn..
  ..nMWWWWwn..
  ..nYYYYYyn..
  ..nyyyyyzn..
  .nMMWWWWwwn.
  nMMWWWWWWwwn
  nnnnnnnnnnnn`), 2, 0);
const WALL_TOP = gen((x, y) => {
  if ((y === 0 || y === 8) && mod(x + (y ? 4 : 0), 8) < 3) return 'w';
  return 'n';
});
const SILL = gen((x, y) => {
  const e = Math.min(x, y, 15 - x, 15 - y);
  if (e === 0) return (x + y) % 2 ? 'w' : 'n';
  if (e === 1 && (x + y) % 3 === 0) return 'w';
  return 'n';
});

export const TILES = { ch3: {
  '.': tile('floorboards', false, BOARDS),
  ',': tile('floorboards_scrap', false, BOARDS_SCRAP),
  ':': tile('ledger_tile', false, LEDGER_TILE),
  'p': tile('paper_snow', false, PAPER),
  'm': tile('plank_bridge', false, BRIDGE),
  'b': tile('brass_plate', false, BRASS),
  'o': tile('ink_spill', false, spill(0), [spill(1)], 500),
  'w': tile('ink_river', true, ink(0), [ink(1), ink(2)], 520),
  'h': tile('paper_heap', true, HEAP),
  'X': tile('shelf_top', true, WALL_TOP),
  'W': tile('shelf_books', true, SHELF),
  'r': tile('shelf_scrolls', true, SHELF_SCROLLS),
  's': tile('steps', false, BRIDGE),                // terrain maps: the recipe paints these three (src/art/terrain.js)
  'T': tile('ledge', true, SHELF),
  'F': tile('frost', false, PAPER),
  'c': tile('card_cabinet', true, CABINET),
  'l': tile('shelf_ladder', true, SHELF_LADDER),
  'e': tile('shelf_end', true, SHELF_END),
  'D': tile('door_sill', false, SILL),
} };
export const SPRITES = { ...PROPS, ...SET, ...MOBS, ...BOSS };
