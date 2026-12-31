// Tall set pieces and small dressing for the terraces of Saltern. Own designs; imported by town.mjs and ch1.mjs.
// Light comes from the top-left. Outlines: n (wood, tile), k (teal slate), 1 (iron), 2 (linen), z (bronze). Contact shadow: A (town) or H (ch1).
import { Cv, P, PW, ell, ball, stamp, anim, still, shift, rnd, mod, prop } from './envlib.mjs';
const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };

// ------------------------------------------------------------------ building kit
/** Scalloped roof slope between two edges. ramp = [dark, shade, mid, light] */
function slope(L, y0, y1, lx, rx, ramp, seed, rime = 0) {
  for (let y = y0; y <= y1; y++) { const a = Math.round(lx(y)), b = Math.round(rx(y)), row = Math.floor((y - y0) / 4), v = (y - y0) % 4;
    for (let x = a; x <= b; x++) { const u = mod(x + (row & 1) * 3, 6), h = rnd(Math.floor((x + (row & 1) * 3) / 6), row, seed); let c = ramp[2];
      if (v === 3) c = u === 0 || u === 5 ? ramp[0] : ramp[1]; else if (u === 5) c = ramp[1]; else if (v === 0 && u < 3) c = ramp[3]; else if (h < 0.14) c = ramp[1]; else if (h > 0.9) c = ramp[3];
      if (b - x < 2 && v < 3) c = ramp[1]; if (x - a < 1) c = ramp[3];
      if (rime && rnd(x >> 2, row, seed + 3) < rime * (1 - (y - y0) / (y1 - y0 + 1) * 0.7) && v < 3) c = v === 0 ? '6' : 'F';
      L.set(x, y, c); } }
}
function windowLit(L, x, y, o = {}) {   // 9x10 window: frame, four warm panes, sill
  const f = o.frame || 'w', sh = o.shutter; L.rect(x, y, 9, 10, f); const lit = o.lit !== false;
  put(L, lit ? [[x + 1, y + 1, 'YLY'], [x + 1, y + 2, 'LLY'], [x + 1, y + 3, 'YYo'], [x + 5, y + 1, 'LYY'], [x + 5, y + 2, 'YYo'], [x + 5, y + 3, 'Yoo'], [x + 1, y + 5, 'YYo'], [x + 1, y + 6, 'Yoo'], [x + 1, y + 7, 'oRo'], [x + 5, y + 5, 'Yoo'], [x + 5, y + 6, 'ooR'], [x + 5, y + 7, 'oRR']]
    : [[x + 1, y + 1, 'fFf'], [x + 1, y + 2, 'Ff2'], [x + 1, y + 3, 'f22'], [x + 5, y + 1, 'Ff2'], [x + 5, y + 2, 'f22'], [x + 5, y + 3, '222'], [x + 1, y + 5, '322'], [x + 1, y + 6, '221'], [x + 1, y + 7, 'F21'], [x + 5, y + 5, '221'], [x + 5, y + 6, '22F'], [x + 5, y + 7, '2FF']]);
  L.rect(x - 1, y + 9, 11, 1, o.sill || 't'); L.rect(x - 1, y + 10, 11, 1, 'n');
  if (sh) for (const sx of [x - 4, x + 10]) { L.rect(sx, y, 3, 9, sh[1]); L.rect(sx, y, 1, 9, sh[2]); L.rect(sx, y + 2, 3, 1, sh[0]); L.rect(sx, y + 6, 3, 1, sh[0]); }
  if (o.box) { L.rect(x - 1, y + 10, 11, 3, 'W'); L.rect(x - 1, y + 10, 11, 1, 'M'); for (let i = 0; i < 11; i++) { L.set(x - 1 + i, y + 9 - (i % 3 === 1 ? 1 : 0), 'KGKgG'[i % 5]); if (i % 3 === 0) L.set(x - 1 + i, y + 8, o.box[i % o.box.length]); } }
}
function door(L, x, y, w, h, r = ['n', 'w', 'W', 'M']) { L.rect(x - 1, y - 1, w + 2, h + 1, r[0]); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) L.set(x + i, y + j, i % 4 === 3 ? r[1] : (i % 4 === 0 ? r[3] : r[2])); L.rect(x, y + 3, w, 1, r[1]); L.rect(x, y + h - 5, w, 1, r[1]); L.rect(x + w - 3, y + (h >> 1), 2, 2, 'Y'); L.set(x + w - 3, y + (h >> 1), 'L'); L.rect(x - 2, y + h, w + 4, 2, 'V'); L.rect(x - 2, y + h, w + 4, 1, 'T'); }
function wall(L, x, y, w, h, o) {   // plaster over a stone footing, timbered
  const [sh, md, lt] = o.wall; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let c = i < 2 ? lt : i > w - 5 ? sh : md; if (rnd((x + i) >> 2, (y + j) >> 1, o.seed) < 0.06) c = sh; if (j < 4) c = o.shade; if (j === 4 && (i & 1)) c = o.shade; L.set(x + i, y + j, c); }
  const fh = o.foot || 7; for (let j = 0; j < fh; j++) for (let i = 0; i < w; i++) { const row = j >> 2, u = mod(i + row * 5, 9), v = j & 3; L.set(x + i, y + h - fh + j, v === 3 || u === 8 ? o.stone[0] : v === 0 ? o.stone[2] : o.stone[1]); }
  if (o.beam) { for (const bx of o.beams) { L.rect(x + bx, y, 2, h - fh, o.beam[1]); L.rect(x + bx, y, 1, h - fh, o.beam[2]); } L.rect(x, y + h - fh - 2, w, 2, o.beam[1]); L.rect(x, y + h - fh - 2, w, 1, o.beam[2]); }
}
function chimney(L, x, y, h, o) { L.rect(x, y, 9, h, o[1]); L.rect(x, y, 2, h, o[2]); L.rect(x + 7, y, 2, h, o[0]); for (let j = 3; j < h; j += 4) L.rect(x, y + j, 9, 1, o[0]); L.rect(x - 1, y - 2, 11, 3, o[1]); L.rect(x - 1, y - 2, 11, 1, o[2]); L.rect(x + 2, y - 4, 5, 2, o[0]); }
function eave(L, x, y, w, trim, rime) { L.rect(x, y, w, 2, trim[1]); L.rect(x, y, w, 1, trim[2]); L.rect(x, y + 2, w, 1, trim[0]); if (rime) for (let i = 0; i < w; i++) { const n = rnd(i >> 1, 3, rime) < 0.45 ? 1 + Math.floor(rnd(i >> 1, 4, rime) * 5) - (i & 1) : 0; for (let j = 0; j < n; j++) L.set(x + i, y + 3 + j, j > 2 ? 'f' : 'F'); } }
const RUSSET = ['n', 'r', 'R', 'o'], SLATE = ['k', 'c', 'H', 'J'], PLUM = ['h', 'm', 'r', 'R'], BLUE = ['u', 'U', 'b', 'B'], IRON = ['1', '2', '3', '4'];
const STONE_T = ['A', 'N', 'V'], STONE_C = ['k', 'c', 'H'], PL_WARM = ['t', 'T', '6'], PL_ROSE = ['s', 'S', 'T'], PL_COLD = ['5', '6', '6'];

/** House with its roof slope toward the viewer. */
function longHouse(o) {
  const W = o.w + 14, H = o.wallH + o.roofH + 24, c = new Cv(W, H), L = new Cv(W, H), x = 7, wy = H - 3 - o.wallH, ry = wy - o.roofH + 3;
  for (let i = 0; i < o.w + 6; i++) { c.set(x - 1 + i, H - 3, o.ground); c.set(x + 2 + i, H - 2, o.ground); }
  wall(L, x, wy, o.w, o.wallH, o); (o.chim || []).forEach(q => chimney(L, x + q[0], ry - q[1], o.roofH, o.brick || STONE_T));
  slope(L, ry, wy + 1, y => x + 5 - (y - ry) / (o.roofH) * 10, y => x + o.w - 6 + (y - ry) / (o.roofH) * 10, o.roof, o.seed, o.rime ? 0.5 : 0);
  L.rect(x + 4, ry - 2, o.w - 8, 3, o.roof[2]); L.rect(x + 4, ry - 2, o.w - 8, 1, o.rime ? '6' : o.roof[3]); for (let i = 0; i < o.w - 8; i += 6) L.set(x + 4 + i, ry - 1, o.roof[0]);
  eave(L, x - 5, wy + 1, o.w + 10, o.trim, o.rime && o.seed);
  for (const d of o.dormers || []) { const dx = x + d, dy = ry + 5; for (let j = 0; j < 8; j++) L.rect(dx - 1 - j, dy + j - 2, 12 + j * 2 - 0, 1, j < 1 ? o.roof[3] : j > 6 ? o.roof[0] : o.roof[2]); L.rect(dx - 2, dy + 5, 14, 12, o.wall[1]); L.rect(dx + 11, dy + 5, 2, 12, o.wall[0]); windowLit(L, dx + 1, dy + 6, o.win); }
  for (const w of o.windows) windowLit(L, x + w[0], wy + w[1], { ...o.win, ...(w[2] || {}) });
  if (o.door) door(L, x + o.door[0], H - 5 - o.door[2], o.door[1], o.door[2], o.doorRamp);
  stamp(c, L, o.out); if (o.post) o.post(c, { x, wy, ry, W, H }); return c.grid();
}
/** Narrow house with its gable toward the viewer. */
function gableHouse(o) {
  const W = o.w + 14, half = (o.w + 10) / 2, gh = Math.round(half * o.pitch), H = o.wallH + gh + 12, c = new Cv(W, H), L = new Cv(W, H), x = 7, mx = W / 2, wy = H - 3 - o.wallH, ty = wy - gh + 3;
  for (let i = 0; i < o.w + 6; i++) { c.set(x - 1 + i, H - 3, o.ground); c.set(x + 2 + i, H - 2, o.ground); }
  (o.chim || []).forEach(q => chimney(L, x + q[0], ty + q[1], 26, o.brick || STONE_T));
  wall(L, x, wy, o.w, o.wallH, o);
  for (let y = ty; y <= wy + 3; y++) { const r = (y - ty) / gh * half; for (let i = Math.ceil(mx - r); i <= Math.floor(mx + r) - 1; i++) { const e = r - Math.abs(i + 0.5 - mx); let k = null; if (e < 1.6) k = o.roof[i < mx ? 3 : 1]; else if (e < 4.5) k = o.roof[(Math.floor(y / 3) & 1) ? 2 : 1]; else if (e < 5.8) k = o.trim[0]; else if (y < wy + 2) k = o.beam && Math.abs(i + 0.5 - mx) < 1 ? o.beam[1] : i < mx - r * 0.4 ? o.wall[2] : i > mx + r * 0.45 ? o.wall[0] : o.wall[1]; if (k) L.set(i, y, k); } }
  if (o.rime) for (let y = ty; y <= wy; y++) { const r = (y - ty) / gh * half; if (rnd(y >> 1, 1, o.seed) < 0.6) { L.set(mx - r, y, '6'); L.set(mx - r + 1, y, 'F'); } }
  if (o.beam) L.rect(x - 1, wy + 2, o.w + 2, 2, o.beam[1]), L.rect(x - 1, wy + 2, o.w + 2, 1, o.beam[2]);
  L.rect(mx - 1, ty - 3, 2, 4, 'y'); ball(L, mx - 0.5, ty - 5, 2.5, 2.5, ['z', 'Y', 'L']);
  for (const w of o.windows) windowLit(L, x + w[0], wy + w[1], { ...o.win, ...(w[2] || {}) });
  if (o.door) door(L, x + o.door[0], H - 5 - o.door[2], o.door[1], o.door[2], o.doorRamp);
  stamp(c, L, o.out); if (o.post) o.post(c, { x, wy, ty, W, H, mx }); return c.grid();
}
const rec = (g, solid, extra = {}) => prop(g[0].length, g.length, Math.round(g[0].length / 2), g.length - 3, solid, { idle: still(g), ...extra });
/** a hanging shop sign on an iron bracket */
const sign = (c, x, y, glyph) => { const S = new Cv(c.w, c.h); S.rect(x, y, 9, 1, '3'); stamp(c, S, '1'); const B = new Cv(c.w, c.h); B.rect(x + 2, y + 3, 8, 8, 'W'); B.rect(x + 2, y + 3, 8, 1, 't'); stamp(c, B, 'n'); c.put(glyph, x + 3, y + 4); };
const wallLamp = (c, x, y) => c.put(PW(6, `
  .1111.
  1YLLY1
  1L66Y1
  1YLYo1
  .1111.
  ..11..`), x, y);
const TW = { wall: PL_WARM, shade: 'M', stone: STONE_T, trim: ['n', 'W', 't'], ground: 'A', out: 'n' };
const house_a = longHouse({ ...TW, w: 74, wallH: 34, roofH: 34, seed: 3, roof: RUSSET, beam: ['n', 'w', 'W'], beams: [0, 24, 48, 72], windows: [[7, 9, { box: ['o', 'Y'] }], [55, 9, { box: ['P', '6'] }]], win: { frame: 'w' }, door: [31, 12, 20], dormers: [14, 46], chim: [[58, 8]], brick: ['m', 'r', 'R'],
  post: (c, q) => { sign(c, q.x + 47, q.wy + 9, P(`.RR.\nRYYR\nRYYR\n.RR.`)); wallLamp(c, q.x + 25, q.wy + 10); } });
const house_b = longHouse({ ...TW, w: 58, wallH: 30, roofH: 30, seed: 8, wall: PL_ROSE, shade: 'd', roof: SLATE, windows: [[8, 8, { shutter: ['g', 'K', 'G'] }], [40, 8, { shutter: ['g', 'K', 'G'] }]], win: {}, door: [25, 10, 18], doorRamp: ['n', 'c', 'C', 'q'], dormers: [23], chim: [[6, 6]] });
const house_c = gableHouse({ ...TW, w: 38, wallH: 46, pitch: 1.25, seed: 5, roof: PLUM, beam: ['n', 'w', 'W'], beams: [0, 36], windows: [[5, 8], [24, 8], [15, -14], [25, 26]], win: { frame: 'w' }, door: [6, 11, 19], chim: [[28, 12]], brick: ['A', 'N', 'V'], post: (c, q) => { sign(c, q.x + 33, q.wy + 3, P(`.zz.\nzYYz\nzLYz\nzzzz`)); } });
const house_d = gableHouse({ ...TW, w: 46, wallH: 32, pitch: 0.95, seed: 9, wall: ['t', 'T', 'T'], roof: RUSSET, windows: [[6, 9, { box: ['j', 'I'] }], [31, 9, { box: ['j', 'I'] }], [19, -13]], win: {}, door: [18, 11, 18], doorRamp: ['m', 'x', 'X', 'p'], beam: ['n', 'w', 'W'], beams: [0, 44] });

// ------------------------------------------------------------------ bell tower: the lantern-crowned tide tower of the Lamp Quarter
function bellTower(f) {
  const W = 64, H = 146, c = new Cv(W, H), L = new Cv(W, H); ell(c, 34, H - 4, 28, 3, 'A');
  const block = (x, y, w, h, s) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const row = Math.floor(j / 6), v = j % 6, u = mod(i + row * 5, 12); let k = i < 3 ? 'T' : i > w - 7 ? 'N' : 'V'; if (v === 5 || u === 11) k = i > w - 7 ? 'A' : 'N'; else if (v === 0 && i < w - 7) k = 'T'; if (rnd(Math.floor((i + row * 5) / 12), row, s) < 0.12 && v > 0 && v < 5 && u < 11) k = i > w - 7 ? 'A' : 't'; L.set(x + i, y + j, k); } };
  block(10, 88, 44, 54, 1); block(14, 50, 36, 38, 2);                                   // two stages
  for (const [x, y, w] of [[7, 84, 50], [11, 47, 42], [8, 138, 48]]) { L.rect(x, y, w, 5, 'V'); L.rect(x, y, w, 1, '6'); L.rect(x, y + 1, w, 1, 'T'); L.rect(x, y + 4, w, 1, 'A'); L.rect(x + w - 6, y + 1, 6, 3, 'N'); }
  // tide dial: seven marks and a bronze hand, on the lower stage
  ell(L, 32, 103, 11, 11, 'z'); ell(L, 32, 103, 9.4, 9.4, (x, y, nx, ny) => nx + ny > 0.5 ? 'c' : nx + ny < -0.6 ? 'q' : 'C'); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 - 1.57; L.rect(Math.round(32 + Math.cos(a) * 7), Math.round(103 + Math.sin(a) * 7), 1, 1, i === 1 ? 'E' : '6'); } L.line(32, 103, 37, 99, 'L'); L.rect(31, 102, 2, 2, 'Y');
  door(L, 26, 122, 12, 16); L.rect(27, 119, 10, 2, 'n'); L.rect(28, 118, 8, 1, 'n');
  // open belfry with the bronze quarter-bell
  L.rect(20, 56, 24, 28, '1'); for (let i = 0; i < 24; i++) { const e = Math.round(5 - Math.sqrt(Math.max(0, 25 - ((i - 11.5) / 2.4) ** 2))); for (let j = 0; j < e; j++) L.set(20 + i, 56 + j, 'V'); }
  L.rect(22, 59, 20, 2, 'W'); L.rect(22, 59, 20, 1, 't'); const s = [0, 2, 0, -2][f]; const Bc = new Cv(W, H);
  for (let y = 62; y < 77; y++) { const t = (y - 62) / 15, hw = 4 + t * 2.6 + (t > 0.8 ? 2 : 0), sx = Math.round(s * t); for (let x = Math.ceil(32 - hw); x <= Math.floor(31 + hw); x++) { const u = (x - 31.5) / hw; Bc.set(x + sx, y, y === 75 ? 'z' : u < -0.55 ? 'Y' : u < -0.2 ? 'L' : u < 0.35 ? 'Y' : u < 0.75 ? 'y' : 'z'); } } Bc.rect(31 + Math.round(s * 1.4), 77, 2, 3, 'z'); stamp(L, Bc, 'n');
  for (let i = 0; i < 6; i++) L.rect(21 + i * 4, 78, 2, 6, 'z'), L.rect(20, 78, 24, 1, 'y');
  // roof cone of teal slate and the great lantern on top
  slope(L, 24, 49, y => 32 - 5 - (y - 24) * 0.78, y => 31 + 5 + (y - 24) * 0.78, SLATE, 4); L.rect(7, 48, 50, 2, 'y'); L.rect(7, 48, 50, 1, 'Y');
  L.rect(26, 21, 12, 4, 'y'); L.rect(26, 21, 12, 1, 'L'); L.rect(27, 8, 10, 13, 'z'); L.rect(28, 9, 8, 11, f % 2 ? 'Y' : 'L'); ell(L, 32, 14, 3, 4, f % 2 ? 'L' : '6'); L.rect(31, 9, 1, 11, 'z'); L.rect(35, 9, 1, 11, 'z'); L.rect(25, 6, 14, 3, 'y'); L.rect(25, 6, 14, 1, 'L'); L.rect(29, 3, 6, 3, 'y'); L.rect(31, 1, 2, 2, 'Y');
  stamp(c, L, 'n'); wallLamp(c, 17, 124); wallLamp(c, 41, 124); return c.grid();
}
// ------------------------------------------------------------------ lamp mast: a ship's mast carrying three lanterns and a pennant
function lampMast(f, cloth) {
  const c = new Cv(40, 84), L = new Cv(40, 84), G = new Cv(40, 84); ell(c, 21, 80, 9, 2, 'A');
  L.rect(18, 8, 3, 70, 'W'); L.rect(18, 8, 1, 70, 't'); L.rect(20, 8, 1, 70, 'w'); for (const y of [24, 44, 62]) { L.rect(17, y, 5, 2, 'z'); L.rect(17, y, 5, 1, 'Y'); }
  L.rect(5, 16, 29, 2, 'W'); L.rect(5, 16, 29, 1, 't'); L.rect(14, 74, 11, 6, 'N'); L.rect(14, 74, 11, 1, 'T'); L.rect(22, 75, 3, 5, 'A'); ball(L, 19.5, 6, 2.5, 2.5, ['z', 'Y', 'L']); stamp(c, L, 'n');
  const lamp = (x, y, s) => { c.line(x + 3, 18, x + 3 + s, y, 'n'); G.put(P(`.zyyz.\nzYLLYz\nzL66Yz\nzL66Yz\nzYLLoz\nzoYYoz\n.zyyz.\n..zz..`), x + s, y); }; lamp(4, 22, [0, 1, 0, -1][f]); lamp(29, 22, [0, -1, 0, 1][f]); lamp(16, 27, 0); stamp(c, G, 'n');
  const F = new Cv(40, 84); for (let i = 0; i < 14; i++) { const w = Math.round(Math.sin(i * 0.6 + f * 1.57) * 1.4), h = 7 - Math.floor(i / 2.4); F.rect(21 + i, 3 + w + Math.floor(i / 5), 1, Math.max(1, h), i % 5 === 4 ? cloth[0] : cloth[1]); F.set(21 + i, 3 + w + Math.floor(i / 5), cloth[2]); } stamp(c, F, cloth[3]); return c.grid();
}
// ------------------------------------------------------------------ brazier, planter, bush, pots, sacks, cart, mooring post, float lantern
const flame = f => P([`..L..\n.LY..\n.LYo.\nLL6Yo\nY66Lo\noYLYE\n.EoE.`, `...L.\n.LL..\n.YLYo\nLY6Lo\nY66LY\nEYLYo\n.EoE.`, `.L...\n..LY.\n.YLYo\noL6LY\nY66Lo\noYLYE\n.EoE.`][f]);
function brazier(f) { const c = new Cv(18, 26), L = new Cv(18, 26); ell(c, 9, 23, 7, 1.6, 'A'); L.rect(3, 11, 12, 4, '2'); L.rect(3, 11, 12, 1, '4'); L.rect(4, 15, 10, 2, '2'); L.rect(8, 17, 2, 4, '3'); L.line(4, 23, 8, 18, '3'); L.line(13, 23, 9, 18, '2'); L.rect(4, 12, 10, 1, 'E'); L.rect(5, 12, 3, 1, 'Y'); stamp(c, L, '1'); c.put(flame(f), 4, 4); c.put(flame((f + 1) % 3), 8, 5); return c.grid(); }
function leaves(L, cx, cy, rx, ry, seed, R = ['v', 'g', 'K', 'G', 'l']) { const n = Math.round(rx * ry / 7); ell(L, cx, cy, rx, ry, R[1]); for (let i = 0; i < n; i++) { const a = rnd(i, 1, seed) * 6.28, d = Math.sqrt(rnd(i, 2, seed)), x = cx + Math.cos(a) * d * rx * 0.86, y = cy + Math.sin(a) * d * ry * 0.86, l = -(Math.cos(a) * 0.5 + Math.sin(a)) * d; const k = l > 0.35 ? R[3] : l > -0.2 ? R[2] : R[1]; L.rect(Math.round(x) - 1, Math.round(y), 3, 1, k); L.set(x, y - 1, l > 0.45 ? R[4] : k); L.set(x + 1, y + 1, R[0]); } }
function bush(fl, s) { const c = new Cv(28, 22), L = new Cv(28, 22); ell(c, 14, 19, 12, 2, 'A'); leaves(L, 9, 12, 7.5, 6, s); leaves(L, 19, 12, 7, 6, s + 1); leaves(L, 14, 8, 7.5, 6, s + 2); stamp(c, L, 'v'); for (let i = 0; i < 9; i++) { const x = 4 + Math.floor(rnd(i, 5, s) * 20), y = 4 + Math.floor(rnd(i, 6, s) * 12); if (c.get(x, y) !== '.' && c.get(x, y) !== 'v') { c.set(x, y, fl[0]); c.set(x + 1, y, fl[1]); c.set(x, y + 1, fl[1]); } } return c.grid(); }
function planter() { const c = new Cv(32, 22), L = new Cv(32, 22), B = new Cv(32, 22); ell(c, 16, 19, 15, 1.6, 'A'); leaves(L, 9, 8, 7, 5, 4); leaves(L, 22, 8, 7, 5, 6); leaves(L, 16, 6, 6, 5, 8); stamp(c, L, 'v'); for (const [x, y, a, b] of [[5, 6, 'P', 'p'], [10, 3, '6', 'Y'], [14, 7, 'P', 'p'], [18, 2, 'Y', 'L'], [22, 6, '6', 'Y'], [26, 8, 'P', 'p']]) put(c, [[x, y - 1, b], [x - 1, y, b + a + b], [x, y + 1, b]]); B.rect(2, 11, 28, 8, 'N'); B.rect(2, 11, 28, 2, 'T'); B.rect(2, 13, 28, 1, 'A'); B.rect(24, 14, 6, 5, 'A'); for (let x = 9; x < 26; x += 8) B.rect(x, 14, 1, 5, 'A'); stamp(c, B, 'n'); return c.grid(); }
const pots = () => { const c = new Cv(26, 22); ell(c, 13, 19, 12, 1.6, 'A'); const pot = (x, y, w, h, r) => { const L = new Cv(26, 22); for (let j = 0; j < h; j++) { const t = Math.abs(j / h - 0.45), hw = w / 2 * (1 - t * t * 1.3); for (let i = Math.ceil(x - hw); i < x + hw; i++) { const u = (i - x) / hw; L.set(i, y + j, u < -0.5 ? r[2] : u < 0.35 ? r[1] : r[0]); } } L.rect(Math.round(x - w * 0.32), y - 1, Math.round(w * 0.64), 2, r[2]); stamp(c, L, 'n'); }; pot(8, 7, 11, 12, ['r', 'R', 'o']); pot(18, 10, 9, 9, ['c', 'C', 'q']); pot(13, 14, 7, 6, ['z', 'y', 'Y']); return c.grid(); };
const sacks = () => { const c = new Cv(28, 20); ell(c, 14, 17, 13, 1.6, 'A'); for (const [x, y, rx, ry] of [[8, 12, 7, 5], [20, 12, 7, 5], [14, 7, 7, 5]]) { const L = new Cv(28, 20); ball(L, x, y, rx, ry, ['W', 't', 'T']); L.rect(x - 1, y - ry - 1, 3, 2, 'M'); stamp(c, L, 'n'); c.set(x + 1, y + 1, 'W'); c.set(x - 1, y + 2, 'W'); } return c.grid(); };
const mooring = () => { const c = new Cv(16, 24), L = new Cv(16, 24); ell(c, 8, 21, 6, 1.6, 'A'); L.rect(5, 5, 6, 16, 'W'); L.rect(5, 5, 2, 16, 't'); L.rect(9, 5, 2, 16, 'w'); L.rect(4, 2, 8, 4, 'N'); L.rect(4, 2, 8, 1, 'T'); stamp(c, L, 'n'); const R = new Cv(16, 24); for (const y of [9, 11, 13]) { R.rect(3, y, 10, 1, 'T'); R.set(12, y, 'M'); R.set(3, y, 't'); } R.line(12, 14, 14, 19, 't'); stamp(c, R, 'n'); return c.grid(); };
const cart = () => { const c = new Cv(46, 34), L = new Cv(46, 34), W2 = new Cv(46, 34); ell(c, 22, 31, 19, 1.8, 'A'); L.rect(4, 13, 32, 10, 'M'); for (let y = 13; y < 23; y++) for (let x = 4; x < 36; x++) if ((y - 13) % 5 === 4) L.set(x, y, 'w'); else if ((y - 13) % 5 === 0) L.set(x, y, 't'); L.rect(4, 13, 2, 10, 't'); L.rect(20, 13, 2, 10, 'W'); L.rect(34, 13, 2, 10, 'w'); L.line(36, 18, 44, 12, 'M'); L.line(36, 19, 44, 13, 'w'); L.rect(31, 23, 2, 8, 'w'); stamp(c, L, 'n');
  ell(W2, 13, 24, 7.5, 7, 'W'); ell(W2, 13, 24, 5.4, 5, '.'); for (let y = 19; y < 30; y++) for (let x = 7; x < 20; x++) if (Math.hypot(x - 13, (y - 24) * 1.05) < 5.2) W2.clr(x, y); W2.line(13, 18, 13, 30, 'M'); W2.line(7, 24, 19, 24, 'M'); W2.rect(12, 23, 3, 3, 'Y'); stamp(c, W2, 'n');
  for (const [x, s] of [[6, 0], [14, 1], [22, 0], [29, 1]]) { const G = new Cv(46, 34); G.put(P(`.zyyz.\nzYLLYz\nzL66Yz\nzYLLoz\nzoYYoz\n.zyyz.`), x, 7 - s * 2); stamp(c, G, 'n'); } return c.grid(); };
const floatLamp = f => { const c = new Cv(18, 18), L = new Cv(18, 18); ell(c, 9, 15, 8, 2, 'k'); ell(c, 9, 15 + (f & 1), 6, 1, 'C'); L.put(P(`...zz...\n..oYYo..\n.oYLLYo.\n.YL66LY.\n.YL66LY.\n.oYLLYo.\n.EoYYoE.\nCqCqCqCq\n.cCCCCc.`), 5, 4 + (f & 1)); stamp(c, L, 'n'); return c.grid(); };
const crab = () => { const c = new Cv(30, 22), L = new Cv(30, 22); ell(c, 15, 19, 14, 1.6, 'A'); for (const [x, y] of [[2, 9], [15, 9], [8, 1]]) { const B = new Cv(30, 22); B.rect(x, y, 13, 9, 'M'); B.rect(x, y, 13, 1, 't'); for (let i = 0; i < 13; i += 3) B.rect(x + i, y + 1, 1, 8, 'w'); B.rect(x, y + 5, 13, 1, 'W'); for (let i = 0; i < 4; i++) put(B, [[x + 1 + i * 3, y - 1 + (i & 1), ['f4', '45', 'B4', '54'][i]], [x + 1 + i * 3, y + (i & 1), '34']]); stamp(c, B, 'n'); } return c.grid(); };   // crates of silver fish

const T = (frames, ms, w, solid, ay) => prop(w, frames[0].length, w >> 1, ay || frames[0].length - 3, solid, { idle: anim(ms, frames) });
export const TOWN_SET = {
  house_a: rec(house_a, [-37, -20, 74, 20]), house_b: rec(house_b, [-29, -18, 58, 18]), house_c: rec(house_c, [-19, -20, 38, 20]), house_d: rec(house_d, [-23, -18, 46, 18]),
  bell_tower: T([0, 1, 2, 3].map(bellTower), 420, 64, [-24, -16, 48, 15]), lamp_mast: T([0, 1, 2, 3].map(f => lampMast(f, ['m', 'x', 'X', 'n'])), 240, 40, [-5, -5, 11, 5]),
  brazier: T([0, 1, 2].map(brazier), 130, 18, [-6, -5, 12, 5]), planter: rec(planter(), [-14, -7, 28, 7]), bush: rec(bush(['6', 'T'], 3), [-9, -5, 18, 5]), bush_rose: rec(bush(['P', 'p'], 12), [-9, -5, 18, 5]),
  pots: rec(pots(), [-11, -6, 22, 6]), sacks: rec(sacks(), [-12, -7, 24, 7]), mooring: rec(mooring(), [-4, -4, 8, 4]), lamp_cart: rec(cart(), [-18, -8, 36, 8]), lantern_float: T([0, 1].map(floatLamp), 700, 18), fish_crates: rec(crab(), [-13, -7, 26, 7]),
};

// ================================================================== chapter 1: the wash houses
const CW = { wall: PL_COLD, shade: '3', stone: STONE_C, trim: ['n', 'R', 'o'], ground: 'H', out: '1', rime: true };
const pipes = (c, x, y, w) => { const L = new Cv(c.w, c.h); L.rect(x, y, w, 3, 'R'); L.rect(x, y, w, 1, 'o'); L.rect(x, y + 2, w, 1, 'r'); for (let i = 6; i < w; i += 14) { L.rect(x + i, y - 1, 3, 5, 'y'); L.rect(x + i, y - 1, 1, 5, 'Y'); } L.rect(x + w - 3, y, 3, 14, 'R'); L.rect(x + w - 3, y, 1, 14, 'o'); stamp(c, L, 'n'); };
const washhouse_a = longHouse({ ...CW, w: 82, wallH: 36, roofH: 32, seed: 13, roof: ['k', 'c', 'H', 'J'], windows: [[8, 10], [22, 10, { lit: false }], [64, 10]], win: { frame: '3', sill: '5' }, door: [40, 14, 21], doorRamp: ['n', 'w', 'W', 'M'], chim: [[14, 7], [60, 10]], brick: ['r', 'R', 'o'],
  post: (c, q) => { pipes(c, q.x + 56, q.wy + 24, 24); wallLamp(c, q.x + 33, q.wy + 11); const L = new Cv(c.w, c.h); L.rect(q.x + 38, q.wy + 4, 18, 7, 'c'); L.rect(q.x + 38, q.wy + 4, 18, 1, 'q'); stamp(c, L, 'k'); put(c, [[q.x + 41, q.wy + 6, '6.66.6.6.66'], [q.x + 41, q.wy + 7, '66.6.66.6.6'], [q.x + 41, q.wy + 8, '6.66.6.66.6']]); } });
function washhouse_b() {                                               // open-fronted shed: three copper basins under a slate roof
  const g = longHouse({ ...CW, w: 66, wallH: 32, roofH: 26, seed: 17, roof: ['u', '2', '3', '4'], windows: [], win: {}, chim: [], foot: 4, post: (c, q) => {
    for (let y = q.wy + 5; y < q.H - 5; y++) for (let x = q.x + 4; x < q.x + 62; x++) c.set(x, y, y < q.wy + 8 ? '0' : (x + y) % 9 === 0 ? 'k' : '1');
    for (const px of [3, 22, 42, 61]) { const L = new Cv(c.w, c.h); L.rect(q.x + px, q.wy + 4, 3, 26, 'M'); L.rect(q.x + px, q.wy + 4, 1, 26, 't'); stamp(c, L, 'n'); }
    for (const bx of [8, 27, 47]) { const L = new Cv(c.w, c.h); ell(L, q.x + bx + 6, q.wy + 24, 6.5, 5, (x, y, nx) => nx < -0.4 ? 'o' : nx < 0.4 ? 'R' : 'r'); ell(L, q.x + bx + 6, q.wy + 20, 6.5, 2, (x, y, nx, ny) => ny < 0 ? '5' : '6'); L.set(q.x + bx + 3, q.wy + 18, '6'); L.set(q.x + bx + 8, q.wy + 17, 'F'); stamp(c, L, 'n'); }
    c.rect(q.x + 11, q.wy + 9, 1, 3, '3'); c.put(P(`.11.\n1Y61\n1oY1\n.11.`), q.x + 32, q.wy + 9); } }); return g; }
// copper boiler: riveted drum on a firebox, tall stack, valve wheel, steam
function boiler(f) {
  const W = 52, H = 100, c = new Cv(W, H), L = new Cv(W, H); ell(c, 26, H - 4, 22, 2.4, 'H');
  const cyl = (L2, x0, x1, y0, y1, r) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const u = (x - x0) / (x1 - x0); L2.set(x, y, u < 0.1 ? r[2] : u < 0.24 ? r[3] : u < 0.36 ? r[4] || r[3] : u < 0.62 ? r[2] : u < 0.86 ? r[1] : r[0]); } };
  const CU = ['n', 'r', 'R', 'o', 'S'], FE = ['1', '2', '3', '4', '5'];
  cyl(L, 21, 30, 18, 50, FE); for (const y of [24, 40]) { L.rect(20, y, 12, 2, '2'); L.rect(20, y, 5, 1, '4'); } L.rect(18, 14, 16, 5, '3'); L.rect(18, 14, 16, 1, '6'); L.rect(29, 15, 5, 4, '2');
  ell(L, 25.5, 50, 17, 9, (x, y, nx, ny) => nx * 0.7 + ny < -0.55 ? 'S' : nx * 0.8 + ny < -0.1 ? 'o' : nx > 0.6 ? 'r' : 'R'); cyl(L, 9, 42, 50, 78, CU);
  for (const y of [53, 66, 77]) { L.rect(8, y, 36, 3, 'y'); L.rect(8, y, 36, 1, 'Y'); L.rect(36, y, 8, 3, 'z'); for (let x = 11; x < 43; x += 5) L.set(x, y + 1, 'L'); }
  L.rect(7, 80, 38, 15, 'c'); for (let y = 80; y < 95; y++) for (let x = 7; x < 45; x++) { const r = Math.floor((y - 80) / 5), u = mod(x + r * 5, 10); L.set(x, y, (y - 80) % 5 === 4 || u === 9 ? 'k' : (y - 80) % 5 === 0 ? 'J' : x > 38 ? 'c' : 'H'); }
  L.rect(18, 83, 16, 10, '1'); L.rect(19, 84, 14, 8, 'E'); for (let x = 19; x < 33; x++) { const h = 3 + Math.floor(rnd(x, f, 5) * 4); L.rect(x, 92 - h, 1, h, 'o'); L.rect(x, 92 - Math.max(1, h - 2), 1, Math.max(1, h - 2), 'Y'); } for (let x = 21; x < 33; x += 4) L.rect(x, 84, 1, 8, '1');
  stamp(c, L, 'n');
  const G = new Cv(W, H); ell(G, 26, 60, 6, 6, 'z'); ell(G, 26, 60, 4.6, 4.6, (x, y, nx, ny) => nx + ny < 0 ? '6' : 'T'); G.line(26, 60, 26 + [2, 3, 2][f], 57 + [0, 1, 1][f], 'E'); stamp(c, G, 'n');
  c.put(P(`F.f.F\n.FFf.\nFf.f.`), 10, 45); for (let i = 0; i < 5; i++) { const x = 38 + (i & 1), y = 80 + i * 2; c.set(x, y, 'F'); }
  const puff = (x, y, r) => ell(c, x, y, r, r * 0.8, (a, b, nx, ny) => nx + ny < 0.1 ? '6' : nx + ny < 0.9 ? '5' : '4'); const q = [[24, 10, 4], [27, 5, 3], [23, 2, 2]]; q.forEach(([x, y, r], i) => { const k = (f + i) % 3; puff(x + k * 2, y - k + 1, Math.max(1.4, r - (i ? k * 0.4 : 0))); }); return c.grid();
}
// tide arch: two pillars of drowned stone and a bronze lintel shaped like a bell rim; the way between areas
function tideArch(f) {
  const W = 84, H = 78, c = new Cv(W, H), L = new Cv(W, H); ell(c, 12, H - 4, 11, 2, 'H'); ell(c, 72, H - 4, 11, 2, 'H');
  const pil = x => { for (let y = 24; y < 74; y++) for (let i = 0; i < 14; i++) { const row = Math.floor(y / 7), v = y % 7, u = mod(i + row * 6, 12); L.set(x + i, y, v === 6 || u === 11 ? '2' : i < 2 || v === 0 ? '5' : i > 10 ? '3' : '4'); } L.rect(x - 2, 70, 18, 5, '3'); L.rect(x - 2, 70, 18, 1, '6'); L.rect(x - 2, 22, 18, 4, '4'); L.rect(x - 2, 22, 18, 1, '6'); }; pil(5); pil(65);
  stamp(c, L, '1'); const B = new Cv(W, H); for (let x = 2; x < 82; x++) { const u = (x - 41.5) / 40, y = Math.round(20 - 13 * Math.sqrt(Math.max(0, 1 - u * u)) + 1); for (let j = 0; j < 8; j++) B.set(x, y + j, j === 0 ? 'L' : j < 3 ? 'Y' : j < 5 ? 'y' : 'z'); if (x % 8 === 2) { B.set(x, y + 3, 'L'); } } stamp(c, B, 'n');
  const G = new Cv(W, H); G.rect(41, 16, 2, 6, 'z'); G.put(P(`..zyyz..\n.zYLLYz.\nzYL66LYz\nzL6666Yz\nzL6666Yz\nzYL66LYz\nzoYLLYoz\n.zoYYoz.\n..zyyz..\n...zz...`), 38 + [0, 1, 0, -1][f], 21); stamp(c, G, 'n');
  for (const [x, y] of [[6, 29], [9, 30], [67, 29], [74, 30], [20, 11], [58, 11]]) { const n = 2 + Math.floor(rnd(x, y, 3) * 5); for (let j = 0; j < n; j++) c.set(x, y + j, j > n - 2 ? 'f' : 'F'); } for (let x = 0; x < W; x++) for (let y = 0; y < 30; y++) if (c.get(x, y) === 'L' && rnd(x >> 1, 1, 9) < 0.4) c.set(x, y, '6'); return c.grid();
}
// linen mast: a tall mast rigged with washing like sails
function linenMast(f) {
  const W = 56, H = 98, c = new Cv(W, H), M = new Cv(W, H); ell(c, 28, H - 4, 12, 2, 'H'); M.rect(26, 4, 4, 90, 'W'); M.rect(26, 4, 1, 90, 't'); M.rect(29, 4, 1, 90, 'w'); for (const [y, x, w] of [[12, 8, 40], [44, 4, 48]]) { M.rect(x, y, w, 3, 'W'); M.rect(x, y, w, 1, 't'); } M.rect(21, 88, 14, 6, 'c'); M.rect(21, 88, 14, 1, 'q'); ball(M, 27.5, 3, 2.6, 2.6, ['z', 'Y', 'L']); stamp(c, M, 'n');
  const sheet = (x, y, w, h, s, R) => { const S = new Cv(W, H); for (let i = 0; i < w; i++) { const ph = f * 1.57 + i * 0.36 + s, hem = h + Math.round(Math.sin(ph) * 1.6 + (rnd(i, s, 2) < 0.2 ? 1 : 0)); for (let j = 0; j < hem; j++) { const t = j / h, dx = Math.round(Math.sin(f * 1.57 + j * 0.13 + s) * t * 2.2), fold = Math.sin(i * 0.7 + j * 0.05 + s + Math.sin(f * 1.57 + s) * 0.6); let k = fold > 0.55 ? R[1] : fold < -0.86 ? R[2] : R[0]; if (i === w - 1) k = R[2]; if (hem - j < 3) k = (i + j) % 3 ? 'F' : 'f'; if (j === 0) k = R[1]; if (R[3] && (j % 9 === 5 || j % 9 === 6) && j < h - 4) k = R[3]; S.set(x + i + dx, y + j, k); } } stamp(c, S, '2'); };
  sheet(9, 15, 15, 25, 1, ['6', '5', '4']); sheet(32, 15, 14, 22, 3, ['6', '5', '4', 'C']); sheet(5, 47, 19, 30, 2, ['6', '5', '4', 'o']); sheet(32, 47, 18, 26, 5, ['F', 'f', 'B']); for (const x of [10, 21, 33, 44]) c.rect(x, 13, 1, 4, 'T'); for (const x of [6, 21, 33, 48]) c.rect(x, 45, 1, 4, 'T'); return c.grid();
}
function hookLamp(f) { const c = new Cv(22, 42), L = new Cv(22, 42), G = new Cv(22, 42); ell(c, 8, 39, 6, 1.5, 'H'); L.rect(6, 5, 3, 33, 'R'); L.rect(6, 5, 1, 33, 'o'); L.rect(8, 5, 1, 33, 'r'); L.rect(4, 35, 7, 4, '3'); L.rect(4, 35, 7, 1, '5'); L.rect(8, 4, 7, 2, 'R'); L.rect(8, 4, 7, 1, 'o'); L.rect(14, 5, 2, 4, 'R'); L.rect(5, 18, 5, 2, 'y'); stamp(c, L, 'n'); G.put(P(f ? `.zyyyz.\nzYLLLYz\nzL666Lz\nzL666Yz\nzYLLLoz\nzoYYYoz\n.zyyyz.\n..zzz..` : `.zyyyz.\nzYLLYYz\nzL66LYz\nzL666Yz\nzYL6Loz\nzoYLYoz\n.zyyyz.\n..zzz..`), 12, 9); stamp(c, G, 'n'); c.set(7, 4, '6'); c.set(9, 3, 'F'); return c.grid(); }
const linenHeap = () => { const c = new Cv(34, 22), L = new Cv(34, 22); ell(c, 17, 19, 16, 1.8, 'H'); for (const [x, y, rx, ry, r] of [[9, 14, 8, 4.5, ['4', '6', '6']], [24, 14, 8, 4.5, ['c', 'C', 'q']], [16, 11, 9, 5, ['4', '5', '6']], [21, 7, 6, 4, ['B', 'f', 'F']], [13, 6, 6, 4, ['4', '6', '6']]]) { const S = new Cv(34, 22); ball(S, x, y, rx, ry, r); S.line(x - rx + 3, y + 1, x + rx - 4, y - 1, r[0]); stamp(c, S, '2'); } return c.grid(); };
const ice = s => { const c = new Cv(28, 28), L = new Cv(28, 28); ell(c, 14, 25, 12, 1.8, 'H'); for (const [x, h, w, t] of [[7, 13, 5, -0.25], [20, 15, 5, 0.25], [13, 23, 7, 0.02], [17, 9, 5, 0.1], [10, 8, 5, -0.1]]) { const S = new Cv(28, 28); for (let j = 0; j < h; j++) { const k = j / h, hw = w / 2 * (k < 0.3 ? k / 0.3 : 1); for (let i = -Math.floor(hw); i <= Math.floor(hw); i++) { const X = x + i + Math.round((h - j) * t); S.set(X, 25 - h + j, i < -0.3 * hw ? '6' : i < hw * 0.3 ? 'F' : i < hw * 0.8 ? 'f' : 'B'); } } stamp(c, S, 'b'); } return c.grid(); };
const bucket = () => { const c = new Cv(16, 18), L = new Cv(16, 18); ell(c, 8, 15, 6, 1.3, 'H'); for (let y = 6; y < 15; y++) { const hw = 5.5 - (y - 6) * 0.17; for (let x = Math.ceil(8 - hw); x < 8 + hw; x++) { const u = (x - 8) / hw; L.set(x, y, y === 9 || y === 13 ? (u < 0 ? 'Y' : 'y') : u < -0.4 ? 'o' : u < 0.4 ? 'R' : 'r'); } } ell(L, 7.5, 6, 5, 1.8, (x, y, nx, ny) => ny < 0 ? 'q' : 'C'); L.set(6, 5, '6'); L.set(9, 6, '6'); stamp(c, L, 'n'); c.line(3, 5, 5, 1, '3'); c.line(5, 1, 10, 1, '4'); c.line(10, 1, 12, 5, '3'); return c.grid(); };
const soap = () => { const c = new Cv(26, 22); ell(c, 13, 19, 12, 1.4, 'H'); const bar = (x, y, r) => { const L = new Cv(26, 22); L.rect(x, y, 10, 5, r[1]); L.rect(x, y, 10, 2, r[2]); L.rect(x + 8, y + 2, 2, 3, r[0]); L.rect(x + 3, y + 3, 3, 1, r[0]); stamp(c, L, r[3]); }; const A = ['M', 't', 'T', 'n'], B = ['H', 'q', 'F', 'k'], C = ['d', 's', 'S', 'n']; bar(2, 14, A); bar(13, 14, B); bar(7, 9, C); bar(8, 4, A); c.put(P(`.66\n6F6\n.65`), 19, 9); return c.grid(); };
const board = () => { const c = new Cv(18, 28), L = new Cv(18, 28); ell(c, 9, 25, 7, 1.3, 'H'); L.rect(3, 3, 12, 22, 'M'); L.rect(3, 3, 2, 22, 't'); L.rect(13, 3, 2, 22, 'W'); L.rect(3, 3, 12, 4, 't'); for (let y = 8; y < 20; y++) L.rect(5, y, 8, 1, y % 3 === 0 ? '6' : y % 3 === 1 ? '4' : '3'); L.rect(5, 21, 3, 4, '.'); for (let y = 21; y < 25; y++) for (let x = 6; x < 12; x++) L.clr(x, y); stamp(c, L, 'n'); return c.grid(); };
export const CH1_SET = {
  washhouse_a: rec(washhouse_a, [-41, -20, 82, 20]), washhouse_b: rec(washhouse_b(), [-33, -18, 66, 18]), boiler: T([0, 1, 2].map(boiler), 190, 52, [-19, -14, 38, 14]), tide_arch: T([0, 1, 2, 3].map(tideArch), 380, 84), linen_mast: T([0, 1, 2, 3].map(linenMast), 210, 56, [-6, -6, 13, 6]),
  hook_lamp: prop(22, 42, 8, 39, [-4, -4, 8, 4], { idle: anim(220, [hookLamp(0), hookLamp(1)]) }), linen_heap: rec(linenHeap(), [-14, -7, 28, 7]), ice_cluster: rec(ice(1), [-10, -6, 20, 6]), bucket: rec(bucket(), [-5, -5, 10, 5]), soap_stack: rec(soap(), [-11, -6, 22, 6]), washboard: rec(board(), [-6, -4, 12, 4]),
};
