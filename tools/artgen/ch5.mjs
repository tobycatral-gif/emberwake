// The Becalmed Fleet (chapter 5 Hollow): tiles. Props, enemies and the boss are in ch5_props.mjs / ch5_mobs.mjs / ch5_boss.mjs.
// Source for src/art/ch5.js (run: node tools/artgen/build_ch45.mjs).
// Floors are decks: silvered fog-grey planks D with 3 seams. The main path is a runner of warm scrubbed boards. Cabins are dark tarred timber.
// The sea is flat slate with a few slack glints that lengthen and shorten instead of travelling: nothing here is going anywhere.
import { gen, over, overPart, rnd, mod, P, PW } from './c45lib.mjs';
import { PROPS } from './ch5_props.mjs';
import { MOBS } from './ch5_mobs.mjs';
import { BOSS } from './ch5_boss.mjs';
import { CH5_SET } from './ch5_sets.mjs';

// ---- weathered deck: 4px planks running left-right, staggered butt joints, a nail at each joint
const OFF = [0, 0, 9, 0];
function deck(seed, hl = 0.5) {
  return gen((x, y) => {
    const pl = y >> 2, ry = y & 3, bx = mod(x + OFF[pl], 16);
    if (ry === 3) return rnd(x, y, seed) < 0.8 ? '3' : 'D';            // seam between planks
    if (pl % 2 === 0 && bx === 15) return '3';                         // butt joint on every other plank
    if (pl % 2 === 0 && bx === 13 && ry === 1) return '3';             // nail
    const gx = mod(x + pl * 5, 16);
    if (ry === 0 && gx < 3 + (pl % 3) && rnd(pl, seed, 1) < hl) return '4';     // silvered grain streak
    if (ry === 2 && gx > 8 && gx < 11 + (pl % 2) && rnd(pl, seed, 2) < 0.5) return '3';
    return 'D';
  });
}
const DECK = deck(2);
const DECK_WORN = over(deck(6), [
  [3, 5, '4'], [2, 6, '444'], [3, 9, '44'], [4, 10, '4'],                                   // a scrubbed pale patch
  [10, 1, '3'], [9, 2, '323'], [10, 2, '2'],                                               // a knot
  [11, 12, '44'], [12, 13, '4F4'], [11, 14, '44'],                                         // rime
]);
// ---- walkway (main path): warm scrubbed boards, 8px wide, laid across the deck planks
const WALK = gen((x, y) => {
  const b = x >> 3, bx = x & 7, jy = b ? 5 : 12;
  if (bx === 7) return 'w';
  if (y === jy) return 'w';
  if (y === mod(jy + 2, 16) && bx === 3) return 'w';                 // one nail per board end
  if (bx === 0) return rnd(x, y >> 1, 3) < 0.7 ? 'M' : 'W';          // worn light edge
  if (rnd(x, y >> 2, 4) < 0.04) return 'M';
  return 'W';
});
// ---- hatch grating: a wooden lattice over the dark hold (second walkable surface)
const GRATE = gen((x, y) => {
  if (x === 0 || y === 0) return 'M';
  if (x === 15 || y === 15) return 'w';
  if (x === 1 || y === 1 || x === 14 || y === 14) return 'W';
  const bx = mod(x - 2, 4), by = mod(y - 2, 4);
  if (bx >= 2 && by >= 2) return bx === 2 || by === 2 ? '1' : 'h';                         // hole (shadowed top-left)
  if (bx < 2 && by < 2) return 'M';
  return bx === 1 || by === 1 ? 'W' : 'M';
});
// ---- a fishing net spread flat on the deck with two glass floats (walkable decal)
const NET = (() => {
  let g = gen((x, y) => { const d = DECK[y][x]; const a = mod(x + y, 6), b = mod(x - y, 6);
    if (a === 0 && b === 0) return '5';
    if (a === 0 || b === 0) return '4';
    return d === '4' ? 'D' : d; });
  return over(g, [[3, 2, 'iIi'], [3, 3, 'IjI'], [3, 4, 'iIi'], [10, 10, 'iIi'], [10, 11, 'IjI'], [10, 12, 'iIi']]);
})();
// ---- the sea: flat, fog-grey, slack. Glints lengthen and shorten in place (3 frames).
function sea(f) {
  const g = gen((x, y) => (rnd(x >> 2, y, 5) < 0.035 ? '1' : '2'));
  const glints = [[1, 2, 6, '3'], [9, 5, 4, 'D'], [3, 9, 7, '3'], [12, 12, 3, 'D'], [0, 14, 4, '3'], [7, 0, 3, '3'], [13, 8, 3, '3']];
  const marks = [];
  glints.forEach(([x, y, n, k], i) => { const d = (f + i) % 3, len = Math.max(1, n - d), x0 = x + (d >> 1); marks.push([x0, y, (k === 'D' ? '3' : '') + k.repeat(len) + (k === 'D' ? '3' : '')]); });
  return over(g, marks);
}
// ---- gangplanks over the water (walkable): 'p' is walked left-right, 'P' up-down
const PLANK_H = gen((x, y) => {
  if (y <= 1) return '2';
  if (y >= 14) return '1';
  if (y === 2 || y === 13) return 'w';
  if (y === 3) return 't';
  if (y === 12) return 'W';
  const c = mod(x, 8);
  if (c === 3) return 'W'; if (c === 4) return 'w';                 // cleats
  if (y === 7 || y === 8) return y === 7 ? 'W' : 'M';
  return rnd(x, y, 6) < 0.06 ? 'W' : 'M';
});
const PLANK_V = gen((x, y) => {
  if (x <= 1) return '2';
  if (x >= 14) return '1';
  if (x === 2 || x === 13) return 'w';
  if (x === 3) return 't';
  if (x === 12) return 'W';
  const c = mod(y, 8);
  if (c === 3) return 't'; if (c === 4) return 'w';
  if (x === 7 || x === 8) return x === 7 ? 'W' : 'M';
  return rnd(x, y, 7) < 0.06 ? 'W' : 'M';
});
// ---- deck-edge rails. 'r' = near edge (deck above, sea below): rail cap and the hull side under it.
const RAIL_LOW = gen((x, y) => {
  if (y <= 5) return DECK[y][x];
  if (y === 6) return 'w';
  const post = mod(x, 8) === 2 || mod(x, 8) === 3;
  if (y === 7) return post ? 'T' : 't';
  if (y === 8) return 'M';
  if (y === 9) return post ? 'M' : 'W';
  if (y === 10) return 'n';
  if (y === 13) return rnd(x, y, 3) < 0.8 ? 'n' : 'w';
  if (y === 15) return '1';
  if (mod(x + (y > 13 ? 5 : 0), 11) === 0) return 'n';
  return y === 11 ? 'W' : 'w';
});
// 'u' = far edge (sea above, deck below): the inside of the bulwark, a low wall of planks and stanchions
const RAIL_TOP = gen((x, y) => {
  const post = mod(x, 8) === 3 || mod(x, 8) === 4;
  if (y === 0) return 'w';
  if (y === 1) return rnd(x, 1, 9) < 0.45 ? 'F' : 't';
  if (y === 2) return 'M';
  if (y === 3) return 'W';
  if (y === 4) return 'n';
  if (y >= 13) return y === 13 ? 'n' : y === 14 ? '2' : '3';
  if (post) return mod(x, 8) === 3 ? 'M' : 'W';
  if (y === 8) return 'n';
  if (mod(x, 8) === 5) return 'n';                                  // post shadow
  return y < 8 ? 'W' : 'w';
});
// '[' = left edge (sea to the left), ']' = right edge
const RAIL_L = gen((x, y) => {
  const post = mod(y, 8) === 2 || mod(y, 8) === 3;
  if (x === 0) return 'w';
  if (x === 1) return post ? 'T' : 't';
  if (x === 2) return 'M';
  if (x === 3) return post ? 'M' : 'W';
  if (x === 4) return 'n';
  if (x === 5) return '2';
  if (x === 6) return '3';
  return DECK[y][x];
});
const RAIL_R = gen((x, y) => {
  const post = mod(y, 8) === 2 || mod(y, 8) === 3;
  if (x === 15) return 'n';
  if (x === 14) return 'W';
  if (x === 13) return 'M';
  if (x === 12) return post ? 'T' : 't';
  if (x === 11) return 'w';
  return DECK[y][x];
});
// ---- cabins: tarred roof cap, dark upright boarding with a rimed top trim and a shadow at the foot
const ROOF = gen((x, y) => {
  if ((y === 5 || y === 11) && rnd(x, y, 13) < 0.55) return '0';
  if (rnd(x, y, 12) < 0.035) return '2';
  if (mod(x + (y > 5 ? (y > 11 ? 3 : 9) : 0), 16) === 0 && y !== 5 && y !== 11 && rnd(x, y >> 1, 14) < 0.7) return '0';
  return '1';
});
const WALL = gen((x, y) => {
  if (y === 0) return rnd(x, 0, 21) < 0.7 ? 'F' : 'f';
  if (y === 1) return rnd(x, 1, 22) < 0.3 ? 'f' : 't';
  if (y === 2) return 'M';
  if (y === 3) return 'n';
  if (y >= 14) return 'n';
  const bx = mod(x, 4);
  if (bx === 3) return 'n';
  if (bx === 0 && y < 6 + Math.floor(rnd(x, 0, 23) * 7)) return 'W';
  if (y === 13) return 'n';
  return 'w';
});
const WALL_PORT = overPart(WALL, P(`
  ..zzzzzz..
  .zYYYYYyz.
  zYyhhhhyyz
  zYhIjIihyz
  zYhjIiihyz
  zYhIiiihyz
  zyhiiiihyz
  zyyhhhhyzz
  .zyyyyyzz.
  ..zzzzzz..
  ...F..f...`), 3, 3);
const WALL_NET = (() => {
  const a = WALL.map(r => r.split(''));
  for (let x = 0; x < 16; x++) { const hem = 10 + Math.round(1.6 * Math.abs(Math.sin((x + 2) / 16 * Math.PI * 2)));
    a[4][x] = x % 2 ? 'T' : 't';                                              // head rope
    for (let y = 5; y <= hem; y++) { const p = mod(x + y, 4) === 0, q = mod(x - y, 4) === 0; if (p && q) a[y][x] = '6'; else if (p || q) a[y][x] = y >= hem ? '4' : '5'; } }
  return over(a.map(r => r.join('')), [[3, 11, 'hIh'], [3, 12, 'IjI'], [3, 13, 'hIh'], [11, 11, 'hIh'], [11, 12, 'IjI'], [11, 13, 'hIh']]);
})();
// ---- stacked crate with a rope coil on top (soft wall; tiles into rows)
const CRATES = (() => PW(16, `
  nnnnnnnnnnnnnnnn
  nFFttttttttttFMn
  nfttttttttttttMn
  ntttMttttttMttWn
  nMMMMMMMMMMMMMWn
  nnnnnnnnnnnnnnnn
  nTtttttttttttttn
  ntMnMMMMMMMMnMWn
  ntMMnMMMMMMnMMWn
  ntMMMnMMMMnMMMWn
  ntMMMMnWWnMMMMWn
  ntMMMMnWWnMMMMWn
  ntMMMnMMMMnMMMWn
  nMMMnWWWWWWnMMwn
  nWWnWWWWWWWWnWwn
  nnnnnnnnnnnnnnnn`))();
// ---- hatchway threshold: a dark mat at a cabin door or companionway
const DOOR = gen((x, y) => {
  const e = Math.min(x, y, 15 - x, 15 - y);
  if (e === 0) return (x + y) % 2 ? 'h' : '1';
  if (e === 1 && (x + y) % 3 === 0) return 'h';
  return '1';
});

// ---- steps, ledge, frost and weed: only seen by the plain tile renderer; the terrain painter (src/art/terrain.js, recipe ch5) draws its own
const STEPS = gen((x, y) => (y & 3) === 3 ? 'w' : (y & 3) === 0 ? 't' : rnd(x >> 2, y >> 2, 81) < 0.2 ? 'W' : 'M');
const LEDGE = gen((x, y) => y === 0 ? 'o' : y === 1 ? 'R' : (y & 3) === 3 ? 'h' : (y & 3) === 0 ? '3' : '2');
const FROST = gen((x, y) => rnd(x >> 1, y >> 1, 82) < 0.3 ? 'F' : 'f');
const WEED = gen((x, y) => rnd(x, y, 83) < 0.2 ? 'J' : 'H');
const WETDECK = gen((x, y) => rnd(x >> 2, y, 84) < 0.15 ? 'i' : 'U');
export const TILES = { ch5: {
  '.': { name: 'deck', solid: false, grid: DECK },
  ',': { name: 'deck_worn', solid: false, grid: DECK_WORN },
  ':': { name: 'walkway', solid: false, grid: WALK },
  'g': { name: 'hatch_grate', solid: false, grid: GRATE },
  'n': { name: 'deck_net', solid: false, grid: NET },
  'p': { name: 'gangplank_h', solid: false, grid: PLANK_H },
  'P': { name: 'gangplank_v', solid: false, grid: PLANK_V },
  'w': { name: 'sea', solid: true, grid: sea(0), anim: [sea(1), sea(2)], ms: 700 },
  'r': { name: 'rail_low', solid: true, grid: RAIL_LOW },
  'u': { name: 'rail_top', solid: true, grid: RAIL_TOP },
  '[': { name: 'rail_left', solid: true, grid: RAIL_L },
  ']': { name: 'rail_right', solid: true, grid: RAIL_R },
  'S': { name: 'crates', solid: true, grid: CRATES },
  'X': { name: 'cabin_roof', solid: true, grid: ROOF },
  'W': { name: 'cabin_wall', solid: true, grid: WALL },
  'c': { name: 'wall_porthole', solid: true, grid: WALL_PORT },
  'v': { name: 'wall_net', solid: true, grid: WALL_NET },
  's': { name: 'deck_steps', solid: false, grid: STEPS },
  'T': { name: 'raised_deck', solid: true, grid: LEDGE },
  'F': { name: 'frosted_deck', solid: false, grid: FROST },
  'f': { name: 'sea_weed', solid: false, grid: WEED },
  'o': { name: 'wet_deck', solid: false, grid: WETDECK },
  'D': { name: 'hatchway', solid: false, grid: DOOR },
} };
export const SPRITES = { ...PROPS, ...CH5_SET, ...MOBS, ...BOSS };
