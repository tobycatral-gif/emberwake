// THROWAWAY stand-in art (lead engineer). Used only for names that the real art modules do not provide yet.
// Uses the real palette keys from src/art/palette.js. Delete this folder once town.js / ch1.js art has landed.
import { CG, hash, tile } from './cg.js';

const T = (grid, solid, anim, ms) => (anim ? { grid, solid, anim, ms } : { grid, solid });
const stones = (x, y, a, b, bw, bh, s) => {            // brick-bond paving: a = stone, b = joint
  const row = Math.floor(y / bh), xx = x + (row % 2 ? bw / 2 : 0);
  if (y % bh === bh - 1 || xx % bw === bw - 1) return b;
  return hash(Math.floor(xx / bw), row, s) < 0.18 ? b : a;
};

// ------------------------------------------------------------------ town tiles
const cobble = (x, y) => stones(x, y, 'V', 'N', 8, 4, 1);
const grass = (x, y) => { const h = hash(x, y, 3); return h < 0.08 ? 'G' : h < 0.2 ? 'g' : 'K'; };
const wallB = (x, y) => (y >= 13 ? (y === 13 ? 'w' : 'W') : (hash(x >> 2, y >> 2, 5) < 0.15 ? 't' : 'T'));
const water = (ph) => (x, y) => { const v = (x + y * 2 + ph * 4) % 16; return (y % 5 === 2 && v < 4) ? 'C' : (y % 7 === 5 && v > 10 && v < 13) ? 'q' : 'c'; };
const roof = (x, y) => (y % 4 === 3 ? 'r' : ((x + (Math.floor(y / 4) % 2) * 3) % 6 === 5 ? 'r' : (hash(x, y, 7) < 0.06 ? 'o' : 'R')));
const TOWN = {
  '.': T(tile(cobble), false),
  ',': T(tile((x, y) => (hash(x, y, 9) < 0.09 && (x + y) % 3 ? 'O' : cobble(x, y))), false),
  ':': T(tile((x, y) => (x === 15 || y === 15 ? 'N' : (hash(x >> 1, y >> 1, 2) < 0.1 ? 'T' : 'V'))), false),
  'g': T(tile(grass), false),
  'f': T(tile((x, y) => { const h = hash(x >> 1, y >> 1, 4); return (x % 2 === 0 && y % 2 === 0 && h < 0.09) ? (h < 0.045 ? '6' : 'Y') : grass(x, y); }), false),
  'p': T(tile((x, y) => (y % 4 === 3 ? 'w' : ((x + Math.floor(y / 4) * 5) % 16 === 0 ? 'w' : (hash(x, y >> 2, 6) < 0.12 ? 'M' : 'W')))), false),
  's': T(tile((x, y) => (y % 4 === 3 ? 'A' : y % 4 === 0 ? 'T' : 'V')), false),
  'w': T(tile(water(0)), true, [tile(water(1)), tile(water(2))], 500),
  'q': T(tile((x, y) => (y < 5 ? (y === 4 ? 'N' : 'V') : y < 9 ? (x % 8 === 7 ? 'a' : 'A') : y === 9 ? ((x + 2) % 5 < 3 ? '6' : 'q') : water(0)(x, y))), true),
  'T': T(tile((x, y) => (y >= 14 ? 'a' : stones(x, y, 'N', 'A', 8, 5, 8))), true),
  'h': T(tile((x, y) => (y >= 3 && y <= 4 ? '5' : (y > 4 && y < 12 ? (x % 4 === 1 ? 'V' : x % 4 === 2 ? 'N' : 'A') : y === 12 ? 'N' : y === 13 ? 'A' : cobble(x, y)))), true),
  'B': T(tile(wallB), true),
  'W': T(tile((x, y) => (x >= 4 && x <= 11 && y >= 3 && y <= 10 ? ((x === 4 || x === 11 || y === 3 || y === 10 || x === 7 || x === 8) ? 'w' : (y < 6 ? 'L' : 'Y')) : wallB(x, y))), true),
  'D': T(tile((x, y) => (x >= 3 && x <= 12 && y >= 2 ? (y >= 14 ? 'N' : (x === 3 || x === 12 || y === 2) ? 'n' : (x === 10 && y === 9) ? 'Y' : (x % 3 === 0 ? 'w' : 'W')) : wallB(x, y))), true),
  'R': T(tile(roof), true),
  'r': T(tile((x, y) => (y < 9 ? roof(x, y) : y < 11 ? 'n' : y === 11 ? 'w' : 'a')), true),
};

// ------------------------------------------------------------------ ch1 tiles
const flag = (x, y) => stones(x, y, 'J', 'H', 16, 8, 11);
const wface = (x, y) => (y < 9 ? (hash(x >> 1, y >> 1, 12) < 0.12 ? '5' : '6') : y === 9 ? 'c' : y < 14 ? ((x % 4 === 3 || y === 11) ? 'c' : 'C') : 'k');
const wash = (ph) => (x, y) => { const v = (x * 2 + y + ph * 5) % 16; return (y % 6 === 1 && v < 3) ? 'q' : (hash(x, y, 13 + ph) < 0.02 ? '6' : (y % 4 === 3 && v > 8 && v < 12) ? 'C' : 'c'); };
const suds = (ph) => (x, y) => { const h = hash((x + ph) >> 1, y >> 1, 14); return h < 0.14 ? 'q' : h < 0.4 ? '5' : '6'; };
const CH1 = {
  '.': T(tile(flag), false),
  ',': T(tile((x, y) => { const d = Math.abs(x - y) < 1 && x > 3 && x < 12; return d ? 'H' : (hash(x, y, 15) < 0.1 && Math.abs(x - y) < 4 ? 'F' : flag(x, y)); }), false),
  ':': T(tile((x, y) => (x % 8 === 7 || y % 8 === 7 ? 'J' : ((x >> 3) + (y >> 3)) % 2 ? '4' : '5')), false),
  'm': T(tile((x, y) => (y % 4 === 3 ? 'w' : (x === 2 || x === 13) ? 'W' : (hash(x, y >> 2, 16) < 0.1 ? 't' : 'M'))), false),
  'o': T(tile((x, y) => { const d = ((x - 8) * (x - 8)) / 36 + ((y - 9) * (y - 9)) / 16; return d < 1 ? ((x === 6 && y === 8) ? 'q' : d > 0.75 ? 'H' : 'C') : flag(x, y); }), false,
    [tile((x, y) => { const d = ((x - 8) * (x - 8)) / 36 + ((y - 9) * (y - 9)) / 16; return d < 1 ? ((x === 9 && y === 10) ? 'q' : d > 0.75 ? 'H' : 'C') : flag(x, y); })], 450),
  'd': T(tile((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); return d < 5 ? ((d > 3.8 || x % 2 === 0) ? '2' : '1') : flag(x, y); }), false),
  'F': T(tile((x, y) => { const h = hash(x, y, 17); return h < 0.05 ? '6' : (x + y) % 2 ? 'F' : (h < 0.5 ? 'f' : 'J'); }), false),
  'w': T(tile(wash(0)), true, [tile(wash(1)), tile(wash(2))], 450),
  'S': T(tile(suds(0)), true, [tile(suds(1))], 600),
  'X': T(tile((x, y) => (y === 15 ? '1' : hash(x >> 2, y >> 2, 18) < 0.12 ? '3' : '2')), true),
  'W': T(tile(wface), true),
  'c': T(tile((x, y) => (y === 4 ? 'o' : y === 5 ? 'R' : y === 6 ? 'r' : (x >= 10 && x <= 11 && y > 6 && y < 10) ? 'R' : wface(x, y))), true),
  'v': T(tile((x, y) => (x >= 4 && x <= 11 && y >= 1 && y <= 7 ? ((x === 4 || x === 11 || y === 1 || y === 7) ? '3' : (x + y) % 3 ? 'f' : 'F') : wface(x, y))), true),
  'D': T(tile((x, y) => (hash(x, y, 19) < 0.08 ? 'k' : '1')), false),
};
export const TILES = { town: TOWN, ch1: CH1 };

// ------------------------------------------------------------------ props
const one = (w, h, ax, ay, grid, solid, extra) => ({ w, h, ax, ay, solid, anims: { idle: { ms: 300, frames: Array.isArray(grid[0]) ? grid : [grid] }, ...(extra || {}) } });
function box(w, h, body, light, dark, ol, deco) {
  const g = new CG(w, h); g.rect(1, 1, w - 2, h - 2, body); g.rect(1, 1, w - 2, 2, light); g.rect(1, h - 4, w - 2, 3, dark);
  if (deco) deco(g); g.outline(ol); g.rect(0, 0, 1, 1, '.'); return g;
}
function lampPost(flick) {
  const g = new CG(16, 44); g.rect(7, 12, 2, 30, '2'); g.rect(5, 40, 6, 3, '2'); g.rect(4, 3, 8, 9, '1'); g.rect(5, 4, 6, 7, flick ? 'Y' : 'L'); g.rect(6, 6, 4, 4, flick ? 'o' : 'Y'); g.rect(3, 1, 10, 2, '2');
  return g.outline('0').grid();
}
function stall(kind) {
  const g = new CG(48, 44);
  g.rect(2, 26, 44, 16, 'W'); g.rect(2, 26, 44, 3, 'M'); g.rect(2, 38, 44, 4, 'w');           // counter
  g.rect(3, 10, 2, 18, 'w'); g.rect(43, 10, 2, 18, 'w');                                       // posts
  if (kind === 'shop') { for (let x = 1; x < 47; x++) g.rect(x, 2, 1, 9, (x >> 2) % 2 ? 'Y' : '6'); g.rect(1, 10, 46, 2, 'y'); g.rect(8, 20, 6, 6, 'R'); g.rect(18, 21, 5, 5, 't'); g.rect(28, 19, 8, 7, 'M'); g.rect(30, 21, 4, 3, 'T'); }
  else { g.rect(1, 2, 46, 9, '2'); g.rect(1, 10, 46, 2, '1'); g.rect(6, 16, 16, 10, 'r'); g.rect(8, 19, 12, 5, 'o'); g.rect(10, 20, 8, 3, 'Y'); g.rect(28, 20, 12, 3, '3'); g.rect(31, 23, 6, 3, '2'); g.rect(26, 12, 2, 5, 'y'); g.rect(34, 12, 2, 5, 'y'); }
  return g.outline(kind === 'shop' ? 'n' : '0').grid();
}
function bell(sw) {
  const g = new CG(24, 36); g.rect(2, 2, 2, 32, 'W'); g.rect(20, 2, 2, 32, 'W'); g.rect(1, 1, 22, 3, 'M'); g.rect(1, 32, 4, 2, 'w'); g.rect(19, 32, 4, 2, 'w');
  const o = sw ? 1 : 0; g.rect(11 + o, 4, 2, 4, 'z'); g.ell(12 + o, 16, 5, 7, 'y'); g.rect(6 + o, 19, 12, 4, 'y'); g.rect(8 + o, 10, 2, 8, 'Y'); g.rect(11 + o * 2, 23, 2, 3, 'z');
  return g.outline('n').grid();
}
function hollowDoor(ph) {
  const g = new CG(32, 48); g.ell(16, 17, 13, 14, 'y'); g.rect(3, 17, 26, 29, 'y'); g.ell(16, 18, 10, 11, 'f'); g.rect(6, 18, 20, 28, 'f');
  for (let y = 9; y < 46; y++) for (let x = 6; x < 26; x++) if (g.get(x, y) === 'f') { const v = (x + y * 2 + ph * 3) % 9; if (v < 2) g.px(x, y, '6'); else if (v < 4) g.px(x, y, 'q'); else if ((x * 3 + y + ph * 5) % 11 === 0) g.px(x, y, 'F'); }
  g.rect(3, 44, 26, 2, 'z'); g.outline('z'); return g.grid();
}
function tree() { const g = new CG(32, 48); g.rect(14, 30, 4, 16, 'W'); g.rect(14, 30, 1, 16, 'w'); g.ell(16, 18, 13, 14, 'g'); g.ell(13, 14, 9, 9, 'K'); g.ell(11, 11, 4, 4, 'G'); g.px(20, 20, 'Y'); g.px(9, 22, 'Y'); g.px(22, 12, 'Y'); return g.outline('v').grid(); }
function boat(b) { const g = new CG(48, 24); g.ell(24, 13 + b, 21, 7, 'W'); g.ell(24, 12 + b, 18, 4, 'w'); g.rect(10, 11 + b, 28, 1, 'M'); g.rect(18, 9 + b, 2, 6, 'M'); g.rect(28, 9 + b, 2, 6, 'M'); g.line(8, 8 + b, 40, 14 + b, 't'); return g.outline('n').grid(); }
function linen(sw) {
  const g = new CG(48, 36); g.rect(2, 4, 2, 31, 'W'); g.rect(44, 4, 2, 31, 'W'); g.line(3, 6, 44, 6, '3');
  g.rect(7 + sw, 7, 15, 20, '6'); g.rect(7 + sw, 22, 15, 5, '5'); g.rect(26 - sw, 7, 14, 17, '6'); g.rect(26 - sw, 20, 14, 4, '5');
  for (let x = 8; x < 40; x += 3) g.px(x, 27 - ((x > 24) ? 3 : 0), 'F');
  g.px(9 + sw, 6, 'W'); g.px(19 + sw, 6, 'W'); g.px(28 - sw, 6, 'W'); g.px(37 - sw, 6, 'W');
  return g.outline('2').grid();
}
function spring(ph) {
  const g = new CG(24, 26); g.ell(12, 18, 10, 6, 'R'); g.ell(12, 17, 8, 4, 'o'); g.ell(12, 17, 6, 3, ph % 2 ? 'Y' : 'L'); g.rect(4, 21, 16, 3, 'r');
  g.outline('n'); const s = [[8, 9], [13, 6], [16, 10]][ph % 3]; g.px(s[0], s[1], '6'); g.px(s[0] + 1, s[1] - 2, '5'); g.px(12, 3 + ph, '6');
  return g.grid();
}
function waylamp(lit, ph) {
  const g = new CG(16, 36); g.rect(7, 14, 2, 20, 'y'); g.rect(5, 32, 6, 3, 'z'); g.rect(4, 9, 8, 6, 'y'); g.rect(5, 10, 6, 3, lit ? (ph ? 'Y' : 'L') : '1');
  if (lit) { g.rect(7, 5 - ph, 2, 5, 'o'); g.px(7 + ph, 4 - ph, 'Y'); }
  return g.outline('z').grid();
}
function sheet(sw) { const g = new CG(48, 40); g.rect(3 + sw, 0, 42, 34, '6'); for (let x = 3; x < 45; x += 4) g.rect(x + sw, 30 + ((x >> 2) % 2) * 2, 4, 4, '5'); for (let y = 4; y < 30; y += 7) g.rect(6 + sw, y, 36, 1, '5'); g.rect(8 + sw, 8, 3, 3, 'F'); g.rect(30 + sw, 18, 4, 3, 'F'); return g.outline('4').grid(); }
function roller(ph) { const g = new CG(24, 24); g.ell(12, 11, 9, 9, '6'); for (let a = 0; a < 6; a++) { const t = a * 1.05 + ph * 0.5; g.ell(12 + Math.cos(t) * 5, 11 + Math.sin(t) * 5, 2, 2, a % 2 ? '5' : 'q'); } return g.outline('4').grid(); }
function chest(open) { const g = box(16, 16, 'W', 'M', 'w', 'n', c => { c.rect(1, 6, 14, 2, 'y'); c.rect(7, 6, 2, 4, 'Y'); if (open) { c.rect(1, 1, 14, 5, '0'); c.rect(3, 3, 10, 2, 'Y'); } }); return g.grid(); }
function tinpenny() { const g = new CG(32, 40); g.line(16, 0, 16, 8, '3'); g.ell(16, 18, 9, 9, 'y'); g.rect(5, 18, 22, 12, 'y'); g.rect(8, 12, 3, 14, 'Y'); g.rect(3, 28, 26, 3, 'z'); g.outline('z'); g.ell(8, 34, 7, 4, '6'); g.ell(22, 35, 8, 4, '6'); g.ell(15, 36, 6, 3, '5'); g.px(12, 14, 'F'); g.px(20, 22, 'F'); return g.grid(); }
function signG() { const g = new CG(16, 20); g.rect(7, 11, 2, 8, 'W'); g.rect(1, 1, 14, 10, '6'); g.rect(1, 1, 14, 1, 'C'); g.rect(1, 10, 14, 1, 'C'); g.rect(3, 4, 7, 1, '2'); g.rect(3, 6, 9, 1, '2'); g.rect(3, 8, 5, 1, '2'); return g.outline('k').grid(); }

const PROPS = {
  lamp_post: one(16, 44, 8, 43, [lampPost(0), lampPost(1)], [-3, -4, 6, 4]),
  shop_stall: one(48, 44, 24, 43, stall('shop'), [-23, -14, 46, 14]),
  smith_forge: one(48, 44, 24, 43, stall('smith'), [-23, -14, 46, 14]),
  save_bell: one(24, 36, 12, 35, [bell(0), bell(0), bell(1), bell(0)], [-8, -6, 16, 6]),
  hollow_door: { w: 32, h: 48, ax: 16, ay: 46, anims: { idle: { ms: 200, frames: [hollowDoor(0), hollowDoor(1), hollowDoor(2)] } } },
  notice_board: one(24, 28, 12, 27, new CG(24, 28).rect(3, 16, 2, 11, 'w').rect(19, 16, 2, 11, 'w').rect(1, 2, 22, 15, 'W').rect(3, 4, 7, 9, 'T').rect(12, 5, 8, 6, '6').rect(14, 12, 3, 3, 'x').outline('n').grid(), [-10, -4, 20, 4]),
  crate: one(16, 18, 8, 17, box(16, 18, 'W', 'M', 'w', 'n', c => { c.line(2, 4, 13, 14, 'w'); c.line(13, 4, 2, 14, 'w'); }).grid(), [-7, -8, 14, 8]),
  barrel: one(16, 20, 8, 19, new CG(16, 20).ell(8, 10, 6, 9, 'W').rect(2, 5, 12, 1, '3').rect(2, 14, 12, 1, '3').rect(5, 2, 2, 16, 'M').outline('n').grid(), [-6, -7, 12, 7]),
  bench: one(24, 16, 12, 15, new CG(24, 16).rect(1, 5, 22, 4, 'M').rect(1, 9, 22, 2, 'W').rect(2, 11, 2, 4, 'w').rect(20, 11, 2, 4, 'w').outline('n').grid(), [-11, -6, 22, 6]),
  tree: one(32, 48, 16, 46, tree(), [-4, -5, 8, 5]),
  boat: { w: 48, h: 24, ax: 24, ay: 14, anims: { idle: { ms: 700, frames: [boat(0), boat(1)] } } },
  net_rack: one(32, 28, 16, 27, (() => { const g = new CG(32, 28); g.rect(2, 3, 2, 24, 'W'); g.rect(28, 3, 2, 24, 'W'); g.rect(2, 3, 28, 2, 'M'); for (let y = 6; y < 22; y++) for (let x = 5; x < 27; x++) if ((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) g.px(x, y, '4'); g.px(8, 21, 'R'); g.px(18, 22, 'R'); return g.outline('n').grid(); })(), [-14, -4, 28, 4]),
  linen_line: one(48, 36, 24, 35, [linen(0), linen(1)], [-22, -3, 44, 4]),
  wash_tub: one(24, 20, 12, 19, new CG(24, 20).ell(12, 11, 10, 7, 'W').ell(12, 9, 8, 4, '5').ell(10, 8, 3, 2, '6').rect(2, 12, 20, 1, '3').outline('n').grid(), [-10, -8, 20, 8]),
  mangle: one(24, 32, 12, 31, new CG(24, 32).rect(4, 4, 3, 27, '2').rect(17, 4, 3, 27, '2').rect(4, 8, 16, 4, '4').rect(4, 14, 16, 4, '4').rect(3, 27, 18, 3, '1').rect(20, 9, 3, 2, 'R').rect(22, 6, 1, 8, 'R').outline('0').grid(), [-9, -6, 18, 6]),
  pump: one(16, 28, 8, 27, new CG(16, 28).rect(6, 6, 4, 20, '3').rect(4, 24, 8, 3, '2').rect(9, 9, 5, 2, 'R').rect(13, 11, 1, 4, 'F').rect(3, 3, 8, 2, '2').rect(2, 4, 2, 6, '2').outline('0').grid(), [-5, -5, 10, 5]),
  basket: one(16, 16, 8, 15, new CG(16, 16).rect(2, 6, 12, 9, 'M').rect(2, 9, 12, 1, 'W').rect(2, 12, 12, 1, 'W').ell(8, 5, 5, 3, '6').px(6, 4, '5').outline('n').grid(), [-6, -6, 12, 6]),
  soap_crate: one(16, 18, 8, 17, box(16, 18, 'W', 'M', 'w', 'n', c => { c.rect(3, 2, 4, 3, 'p'); c.rect(9, 2, 4, 3, 'q'); c.rect(3, 9, 10, 4, 'T'); }).grid(), [-7, -8, 14, 8]),
  foam_pile: { w: 24, h: 14, ax: 12, ay: 12, anims: { idle: { ms: 500, frames: [new CG(24, 14).ell(8, 9, 6, 4, '6').ell(16, 8, 7, 5, '6').ell(12, 10, 5, 3, '5').px(14, 6, 'q').grid(), new CG(24, 14).ell(8, 9, 6, 4, '6').ell(16, 8, 7, 5, '6').ell(12, 10, 5, 3, '5').px(9, 7, 'q').grid()] } } },
  wick_pack: one(16, 16, 8, 15, new CG(16, 16).rect(3, 5, 10, 10, 'M').rect(3, 5, 10, 3, 't').rect(5, 2, 2, 4, '6').rect(8, 1, 2, 5, '6').rect(7, 9, 2, 3, 'W').outline('n').grid(), [-6, -5, 12, 5]),
  warm_spring: one(24, 26, 12, 24, [spring(0), spring(1), spring(2)], [-9, -7, 18, 7]),
  tinpenny_bell: one(32, 40, 16, 38, tinpenny(), [-12, -8, 24, 8]),
  sheet_hang: { w: 48, h: 40, ax: 24, ay: 36, anims: { idle: { ms: 600, frames: [sheet(0), sheet(1)] } } },
  waylamp: { w: 16, h: 36, ax: 8, ay: 35, solid: [-4, -4, 8, 4], anims: { unlit: { ms: 300, frames: [waylamp(0, 0)] }, lit: { ms: 250, frames: [waylamp(1, 0), waylamp(1, 1)] } } },
  sign: one(16, 20, 8, 19, signG(), [-5, -3, 10, 3]),
  foam_roller: { w: 24, h: 24, ax: 12, ay: 20, anims: { idle: { ms: 120, frames: [roller(0), roller(1), roller(2), roller(3)] } } },
  chest: { w: 16, h: 16, ax: 8, ay: 15, solid: [-7, -7, 14, 7], anims: { closed: { ms: 300, frames: [chest(false)] }, open: { ms: 300, frames: [chest(true)] } } },
};
PROPS.lamp_post.anims.idle.ms = 350; PROPS.warm_spring.anims.idle.ms = 250; PROPS.linen_line.anims.idle.ms = 900; PROPS.save_bell.anims.idle.ms = 500;

// ------------------------------------------------------------------ enemies + boss (simple readable shapes)
function crab(pose) {
  const g = new CG(24, 24); const up = pose === 'tell' ? -3 : 0, w = pose === 'atk' ? 2 : 0;
  g.ell(12, 14 + up, 7, 5, '6'); g.ell(11, 12 + up, 4, 2, 'F'); g.rect(7, 17 + up, 10, 2, '5');
  g.ell(4 - w, pose === 'tell' ? 7 : 12, 2, 2, '6'); g.ell(20 + w, pose === 'tell' ? 7 : 12, 2, 2, '6');
  for (const x of [7, 10, 14, 17]) g.rect(x, 19 + up, 1, 2 - up, '4');
  if (pose === 'move2') { g.rect(7, 19, 1, 2, '.'); g.rect(6, 19, 1, 2, '4'); g.rect(17, 19, 1, 2, '.'); g.rect(18, 19, 1, 2, '4'); }
  g.outline('3'); g.px(10, 11 + up, '0'); g.px(14, 11 + up, '0'); if (pose === 'hurt') { g.px(10, 11, 'X'); g.px(14, 11, 'X'); }
  return g.grid();
}
function gull(pose) {
  const g = new CG(24, 24); const st = pose === 'atk';
  g.ell(11, 11, st ? 7 : 5, st ? 3 : 4, '6'); g.ell(15, 8, 3, 3, '6'); g.rect(pose === 'tell' ? 15 : 18, pose === 'tell' ? 7 : 8, 5, 2, 'M'); g.rect(pose === 'tell' ? 15 : 18, pose === 'tell' ? 10 : 9, 4, 1, 'W');
  const wy = pose === 'move2' ? 13 : 5; g.rect(6, Math.min(wy, 11), 7, Math.abs(11 - wy) > 2 ? 3 : 2, '5'); g.rect(4, wy, 5, 2, '4');
  g.outline('2'); g.px(16, 7, '0'); return g.grid();
}
function billow(pose) {
  const g = new CG(24, 24); const sq = pose === 'tell' ? 3 : 0, wd = pose === 'atk' ? 2 : 0;
  g.rect(6 + sq - wd, 3 + sq, 12 - sq * 2 + wd * 2, 14 - sq, '6'); for (let x = 6 + sq - wd; x < 18 - sq + wd; x += 3) g.rect(x, 17, 2, pose === 'move2' ? 2 : 3, '5');
  g.rect(7 + sq, 4 + sq, 2, 10 - sq, 'F'); g.outline('4'); g.px(10, 8 + sq, '0'); g.px(14, 8 + sq, '0'); g.rect(11, 11 + sq, 2, 1, '2'); return g.grid();
}
const mob = (fn) => ({ w: 24, h: 24, ax: 12, ay: 21, anims: { move: { ms: 180, frames: [fn('move'), fn('move2')] }, tell: { ms: 120, frames: [fn('tell')] }, atk: { ms: 120, frames: [fn('atk')] }, hurt: { ms: 150, frames: [fn('hurt')] } } });
function tub(pose) {
  const g = new CG(64, 64); const low = pose === 'tell3' || pose === 'atk3' || pose === 'hide' ? 5 : pose === 'phase' ? -4 : 0;
  if (pose !== 'hide' && pose !== 'atk3') { for (const [x, d] of [[10, -1], [18, -1], [44, 1], [52, 1]]) { g.line(x + 3, 44, x + d * 4, 56, '6'); g.line(x + 4, 44, x + d * 4 + 1, 56, '5'); } g.ell(32, 46, 16, 7, '6'); g.ell(32, 44, 12, 4, 'F'); g.px(27, 45, '0'); g.px(37, 45, '0'); g.rect(26, 44, 2, 2, pose === 'dead' ? '0' : 'B'); g.rect(36, 44, 2, 2, pose === 'dead' ? '0' : 'B'); }
  g.ell(32, 26 + low, 23, 17, 'R'); g.rect(9, 26 + low, 46, 12, 'R'); g.ell(26, 18 + low, 10, 7, 'o'); g.rect(9, 34 + low, 46, 4, 'r'); g.rect(9, 30 + low, 46, 1, 'y'); g.rect(14, 12 + low, 3, 3, 'L');
  if (pose !== 'dead') for (let x = 12; x < 52; x += 7) g.px(x, 22 + low + (x % 3), 'F');
  if (pose === 'hide' || pose === 'atk3') { g.rect(16, 38 + low, 32, 3, '0'); g.px(26, 39 + low, 'L'); g.px(38, 39 + low, 'L'); }
  // paddle
  const pad = { tell1: [50, 2, 0], atk1: [54, 34, 1], tell2: [56, 20, 0], atk2: [2, 30, 1], idle: [54, 18, 0], move: [54, 20, 0], hurt: [54, 22, 0], phase: [54, 6, 0], dead: [54, 34, 1], stun: [54, 30, 1] }[pose];
  if (pad) { g.rect(pad[0], pad[1], 6, 12, 'M'); g.rect(pad[0] + 2, pad[1] + 12, 2, 10, 'W'); g.rect(pad[0], pad[1], 6, 2, 't'); }
  if (pose === 'stun') { g.px(22, 6, 'Y'); g.px(32, 3, 'Y'); g.px(42, 6, 'Y'); }
  if (pose === 'phase') { g.px(8, 8, '6'); g.px(56, 10, '6'); g.px(30, 2, '6'); g.px(20, 4, '5'); g.px(44, 4, '5'); }
  return g.outline('n').grid();
}
const B = (p, ms = 200) => ({ ms, frames: [tub(p)] });
const ENEMY = {
  sudskipper: mob(crab), peg_gull: mob(gull), billow: mob(billow),
  coppertub: { w: 64, h: 64, ax: 32, ay: 58, anims: { idle: { ms: 450, frames: [tub('idle'), tub('move')] }, move: { ms: 160, frames: [tub('idle'), tub('move')] },
    tell1: B('tell1'), atk1: B('atk1'), tell2: B('tell2'), atk2: B('atk2'), tell3: B('tell3'), atk3: B('atk3'), hurt: B('hurt'), phase: B('phase'), dead: B('dead'), hide: B('hide'), stun: B('stun') } },
};
ENEMY.peg_gull.ay = 16;

export const SPRITES = { ...PROPS, ...ENEMY };
