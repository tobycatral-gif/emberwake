// Set pieces and small dressing for the lashed hulls of the Becalmed Fleet (chapter 5). Own designs; imported by ch5.mjs.
// Mood: silvered timber, plum tar and slack rust canvas, violet glass, a few warm lamps in fog. Light from the top-left. Contact shadow: 2.
import { Cv, P, PW, ell, ball, stamp, anim, still, rnd, mod, prop, put, seg } from './c45lib.mjs';
const SH = '2', RUST = ['n', 'r', 'R', 'o'], WOOD = ['n', 'w', 'W', 'M', 't'], SILV = ['A', 'N', 'V', 'T'], TAR = ['h', '1', '2', '3'], GLASS = ['i', 'I', 'j'];
/** level boarding; r = [seam, shade, mid, light] */
function boards(L, x, y, w, h, r, s, step = 4) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const row = Math.floor(j / step), v = j % step, t = rnd(Math.floor((i + row * 11) / 27), row, s); let k = v === step - 1 ? r[0] : v === 0 ? r[3] : r[2]; if (v !== step - 1 && mod(i + row * 11, 27) === 26) k = r[0]; else if (t < 0.24 && v) k = r[1]; if (i > w - 5 && k !== r[0]) k = r[1]; L.set(x + i, y + j, k); } }
const spar = (L, x, y0, y1, w = 4) => { L.rect(x, y0, w, y1 - y0, 'W'); L.rect(x, y0, 1, y1 - y0, 't'); L.rect(x + w - 1, y0, 1, y1 - y0, 'w'); };
const yard = (L, x, y, w) => { L.rect(x, y, w, 3, 'W'); L.rect(x, y, w, 1, 't'); L.rect(x, y + 2, w, 1, 'w'); };
function lampAt(c, x, y, f) { const G = new Cv(c.w, c.h); G.put(PW(7, f ? `
  ..zyz..
  .zyyyz.
  .yLLYz.
  .L66Lz.
  .L6LYz.
  .oYYoz.
  .zyyyz.
  ..zzz..` : `
  ..zyz..
  .zyyyz.
  .yLYYz.
  .L66Yz.
  .L66Lz.
  .oYYoz.
  .zyyyz.
  ..zzz..`), x, y); stamp(c, G, 'n'); return c; }
function port(c, x, y, r, warm) { const L = new Cv(c.w, c.h); ell(L, x, y, r + 1.4, r + 1.4, (a, b, nx, ny) => nx + ny < -0.3 ? 'Y' : nx + ny < 0.6 ? 'y' : 'z'); ell(L, x, y, r, r, (a, b, nx, ny) => warm ? (nx + ny < -0.4 ? 'L' : nx + ny < 0.5 ? 'Y' : 'o') : nx + ny < -0.5 ? 'j' : nx + ny < 0.4 ? 'I' : 'i'); L.set(x - 1, y - 1, '6'); stamp(c, L, 'n'); }
/** slack canvas: hangs from a yard in deep folds, breathing a little */
function sail(c, x, y, w, h, f, s, R = RUST) { const L = new Cv(c.w, c.h); for (let i = 0; i < w; i++) { const u = i / (w - 1), sag = Math.sin(u * Math.PI), len = h - Math.abs(Math.sin(u * 7 + s)) * 5 - (1 - sag) * 7 + Math.round(Math.sin(f * 1.57 + i * 0.3)); for (let j = 0; j < len; j++) { const t = j / h, dx = Math.round(Math.sin(f * 1.57 + j * 0.07 + s) * t * 1.6 + (0.5 - u) * t * 6), fold = Math.sin(i * 0.62 + Math.sin(j * 0.06 + s) * 1.4 + Math.sin(f * 1.57) * 0.25); let k = fold > 0.9 ? R[3] : fold > 0.12 ? R[2] : fold > -0.72 ? R[1] : R[0]; if (j % 17 === 16) k = R[1]; if (k === R[3] && j > h * 0.7) k = R[2]; if (j > len - 2) k = R[1]; L.set(x + i + dx, y + j, k); } }
  for (const [a, b] of [[0.28, 0.45], [0.68, 0.62]]) { const X = Math.round(x + w * a), Y = Math.round(y + h * b); for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) if (L.get(X + i, Y + j) !== '.') L.set(X + i, Y + j, i === 0 || j === 0 || i === 6 || j === 6 ? ((i + j) % 2 ? 'T' : R[1]) : (i + j) % 5 === 0 ? 'd' : 'R'); } stamp(c, L, 'n'); }
function net(c, x, y, w, h, s, f = 0) { for (let i = 0; i <= w; i++) { const u = i / w, len = h * (0.72 + 0.28 * Math.sin(u * Math.PI * 2 + s)); for (let j = 0; j < len; j++) { const X = x + i + Math.round(Math.sin(f * 1.57 + j * 0.1) * j / h); if (mod(i + j, 5) === 0 || mod(i - j, 5) === 0) c.set(X, y + j, j < len * 0.5 ? '5' : '4'); } if (i % 9 === 4) { const L = new Cv(c.w, c.h); ball(L, x + i, y + len, 2.3, 2.3, GLASS, 'F'); stamp(c, L, 'h'); } } }
const T = (frames, ms, solid, o = {}) => prop(frames[0][0].length, frames[0].length, o.ax || frames[0][0].length >> 1, o.ay || frames[0].length - 3, solid, { idle: frames.length > 1 ? anim(ms, frames) : still(frames[0]) });
function pitched(L, x0, x1, y0, y1, inset, r, s) { for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0), a = Math.round(x0 + inset * (1 - t)), b = Math.round(x1 - inset * (1 - t)); for (let x = a; x <= b; x++) { const u = mod(x + (Math.floor(y / 5) & 1) * 4, 9), v = (y - y0) % 5; let k = v === 4 ? r[0] : v === 0 ? r[3] : r[2]; if (u === 8 && v !== 4) k = r[1]; if (rnd(Math.floor(x / 9), Math.floor((y - y0) / 5), s) < 0.24 && v && v < 4) k = r[1]; if (b - x < 3) k = r[1]; if (x === a) k = r[3]; L.set(x, y, k); } } }

// ------------------------------------------------------------------ deckhouse: a long low cabin, shingled in rust, three round lights and a stovepipe
function deckhouse(f) {
  const W = 104, H = 82, c = new Cv(W, H), S = new Cv(W, H), L = new Cv(W, H); ell(c, 52, H - 4, 48, 2.2, SH); S.rect(78, 8, 6, 22, '2'); S.rect(78, 8, 2, 22, '4'); S.rect(83, 8, 1, 22, '1'); S.rect(75, 5, 12, 4, '3'); S.rect(75, 5, 12, 1, '5'); stamp(c, S, 'h'); for (let i = 0; i < 3; i++) { const k = i + f / 3; ell(c, 82 + Math.sin(k * 2) * 2 + k * 2, 5 - k * 2.4, 3 - k * 0.5, 2.2 - k * 0.4, k < 1 ? '5' : k < 2 ? '4' : 'D'); }
  boards(L, 9, 42, 86, H - 46, SILV, 3); L.rect(9, 42, 86, 3, 'A'); for (const x of [9, 34, 66, 92]) { L.rect(x, 42, 3, H - 46, 'c'); L.rect(x, 42, 1, H - 46, 'C'); } L.rect(7, H - 7, 90, 3, 'k'); L.rect(7, H - 7, 90, 1, 'c');
  pitched(L, 3, 100, 18, 42, 12, RUST, 5); L.rect(15, 16, 74, 3, 'R'); L.rect(15, 16, 74, 1, 'o'); L.rect(2, 41, 100, 3, 'c'); L.rect(2, 41, 100, 1, 'q'); L.rect(2, 43, 100, 1, 'k'); stamp(c, L, 'n');
  const D = new Cv(W, H); D.rect(42, 52, 17, H - 56, 'k'); for (let i = 0; i < 15; i++) for (let j = 0; j < H - 58; j++) D.set(43 + i, 54 + j, i % 5 === 4 ? 'k' : i % 5 === 0 ? 'C' : 'c'); D.rect(54, 64, 2, 2, 'Y'); D.rect(39, H - 5, 23, 2, 'M'); D.rect(39, H - 5, 23, 1, 't'); stamp(c, D, 'n'); port(c, 50, 59, 2.6, true); port(c, 23, 58, 5, true); port(c, 80, 58, 5, f !== 1);
  const B = new Cv(W, H); ell(B, 67, 60, 0.1, 0.1, 'x'); ell(B, 0, 0, 0, 0, '.'); stamp(c, B, null); lampAt(c, 34, 48, f & 1); lampAt(c, 62, 48, (f + 1) & 1); for (let i = 0; i < 98; i++) if (rnd(i >> 1, 4, 6) < 0.3) { const n = 1 + Math.floor(rnd(i >> 1, 5, 6) * 4); for (let j = 0; j < n; j++) c.set(3 + i, 45 + j, j > 1 ? 'f' : 'F'); } return c.grid();
}
// ------------------------------------------------------------------ wheelhouse: tall and narrow, a band of lit windows, a signal lamp on its roof
function wheelhouse(f) {
  const W = 66, H = 98, c = new Cv(W, H), L = new Cv(W, H), M = new Cv(W, H); ell(c, 33, H - 4, 28, 2.2, SH); spar(M, 31, 2, 26, 3); yard(M, 22, 8, 21); stamp(c, M, 'n'); for (const x of [23, 41]) { c.line(x, 10, x, 18, 'n'); } lampAt(c, 20, 13, f & 1); lampAt(c, 37, 13, (f + 1) & 1);
  L.rect(8, 28, 50, 4, 'r'); L.rect(6, 31, 54, 4, 'R'); L.rect(8, 28, 50, 1, 'o'); L.rect(6, 31, 54, 1, 'o'); L.rect(6, 34, 54, 1, 'n'); boards(L, 11, 35, 44, H - 39, SILV, 8); L.rect(11, 35, 44, 2, 'A'); L.rect(9, 57, 48, 4, 'c'); L.rect(9, 57, 48, 1, 'q'); L.rect(9, 60, 48, 1, 'k'); for (const x of [11, 52]) { L.rect(x, 35, 3, H - 39, 'c'); L.rect(x, 35, 1, H - 39, 'C'); } L.rect(9, H - 7, 48, 3, 'k'); L.rect(9, H - 7, 48, 1, 'c');
  for (let q = 0; q < 3; q++) { const x = 15 + q * 13; L.rect(x, 39, 11, 16, 'w'); L.rect(x + 1, 40, 9, 14, 'z'); for (let j = 0; j < 13; j++) for (let i = 0; i < 8; i++) if (i !== 4 && j !== 6) L.set(x + 1 + i, 41 + j, i + j < 5 ? '6' : i + j < 10 ? 'L' : j < 9 ? 'Y' : 'o'); } stamp(c, L, 'n');
  const R = new Cv(W, H); ell(R, 33, 75, 9, 9, 'w'); ell(R, 33, 75, 6.8, 6.8, '.'); for (let y = 66; y < 85; y++) for (let x = 24; x < 43; x++) if (Math.hypot(x - 33, y - 75) < 6.6) R.clr(x, y); for (let a = 0; a < 8; a++) { const q = a / 8 * 6.283 + 0.2; R.line(33, 75, 33 + Math.cos(q) * 11, 75 + Math.sin(q) * 11, a % 2 ? 'M' : 't'); } ell(R, 33, 75, 2.6, 2.6, 'y'); R.set(32, 74, 'L'); stamp(c, R, 'n'); return c.grid();
}
// ------------------------------------------------------------------ great mast: two yards of slack rust canvas and a lantern at the truck
function greatMast(f) {
  const W = 104, H = 146, c = new Cv(W, H), M = new Cv(W, H); ell(c, 52, H - 4, 14, 2.4, SH); for (const [a, b] of [[52, 12], [52, 92]]) for (let j = 0; j < H - 30; j += 1) if (j % 2 === 0) c.set(a + (b - a) * j / (H - 30), 18 + j, 'A'); spar(M, 49, 10, H - 5, 6); yard(M, 14, 22, 76); yard(M, 6, 72, 92); M.rect(44, H - 14, 16, 9, 'c'); M.rect(44, H - 14, 16, 1, 'q'); M.rect(56, H - 13, 4, 8, 'k'); for (const y of [40, 60, 92, 112]) { M.rect(48, y, 8, 2, 'z'); M.rect(48, y, 4, 1, 'Y'); } stamp(c, M, 'n');
  sail(c, 17, 25, 30, 40, f, 1); sail(c, 57, 25, 30, 36, f, 3); sail(c, 9, 75, 37, 50, f, 2, ['n', 'r', 'R', 'd']); sail(c, 58, 75, 36, 46, f, 5); for (let x = 16; x < 90; x += 9) c.rect(x, 21, 2, 5, 'T'); for (let x = 9; x < 97; x += 9) c.rect(x, 71, 2, 5, 'T'); return lampAt(c, 48, 2, f & 1).grid();
}
// ------------------------------------------------------------------ net derrick: a leaning boom hung with wet nets and violet glass floats
function derrick(f) {
  const W = 84, H = 112, c = new Cv(W, H), M = new Cv(W, H); ell(c, 30, H - 4, 16, 2.2, SH); spar(M, 26, 8, H - 5, 5); for (let i = 0; i < 54; i++) { const y = Math.round(44 - i * 0.62); M.rect(28 + i, y, 1, 3, 'W'); M.set(28 + i, y, 't'); M.set(28 + i, y + 2, 'w'); } M.rect(4, 26, 26, 3, 'W'); M.rect(4, 26, 26, 1, 't'); M.rect(20, H - 14, 17, 9, 'c'); M.rect(20, H - 14, 17, 1, 'q'); M.rect(33, H - 13, 4, 8, 'k'); stamp(c, M, 'n'); c.line(29, 9, 80, 12, 'n'); c.line(27, 9, 5, 26, 'n'); net(c, 33, 42, 42, 44, 1, f); net(c, 5, 29, 20, 46, 3, f); return lampAt(c, 76, 14, f & 1).grid();
}
// ------------------------------------------------------------------ keel house: an upturned hull on posts, lit inside
function keelHouse(f) {
  const W = 112, H = 68, c = new Cv(W, H), I = new Cv(W, H), L = new Cv(W, H); ell(c, 56, H - 4, 50, 2.2, SH); I.rect(14, 36, 84, H - 40, 'h'); for (let y = 38; y < H - 4; y++) for (let x = 40; x < 74; x++) { const d = Math.hypot((x - 57) / 17, (y - 58) / 18); if (d < 1) I.set(x, y, d < 0.4 ? 'Y' : d < 0.65 ? 'o' : d < 0.85 ? 'R' : 'r'); } for (const x of [14, 36, 74, 95]) spar(I, x, 34, H - 4, 4); boards(I, 18, 44, 18, H - 48, SILV, 4); boards(I, 78, 44, 17, H - 48, SILV, 6); stamp(c, I, 'n');
  for (let x = 2; x < 110; x++) { const u = (x - 55.5) / 54, top = Math.round(8 + Math.pow(Math.abs(u), 2.6) * 24), bot = Math.round(38 - Math.abs(u) * 2); for (let y = top; y <= bot; y++) { const t = (y - top) / Math.max(1, bot - top), row = Math.floor(t * 6), v = t * 6 - row; let k = v > 0.78 ? 'h' : v < 0.22 ? (row < 2 ? 'I' : '3') : row === 0 ? '3' : u > 0.6 ? '1' : '2'; if (row === 5) k = v > 0.6 ? 'n' : v < 0.3 ? 'o' : 'R'; if (mod(x, 13) === 5 && v > 0.3 && v < 0.6) k = '4'; L.set(x, y, k); } } for (let x = 12; x < 100; x++) { const y = Math.round(8 + Math.pow(Math.abs((x - 55.5) / 54), 2.6) * 24); L.rect(x, y - 3, 1, 3, 'W'); L.set(x, y - 3, 't'); } stamp(c, L, 'n'); port(c, 27, 52, 3.4, true); port(c, 86, 52, 3.4, true); const K = new Cv(W, H); K.rect(53, 52, 8, 8, '2'); K.rect(53, 52, 8, 1, '4'); K.rect(54, 55, 6, 4, f % 2 ? 'Y' : 'L'); K.rect(56, 40, 2, 12, '2'); stamp(c, K, 'n'); lampAt(c, 37, 41, f & 1); return lampAt(c, 70, 41, (f + 1) & 1).grid();
}
// ------------------------------------------------------------------ oar arch: two crossed pairs of sweeps with a net and a brass ship's lamp; marks the way in
function oarArch(f) {
  const W = 92, H = 88, c = new Cv(W, H), L = new Cv(W, H); ell(c, 13, H - 4, 11, 2, SH); ell(c, 79, H - 4, 11, 2, SH); for (const [a, b] of [[8, 16], [83, 75]]) { seg(L, a, H - 6, b, 8, 4, 'W'); seg(L, a - 1, H - 6, b - 1, 8, 1, 't'); } for (const [a, b] of [[19, 5], [72, 86]]) { seg(L, a, H - 6, b, 8, 3, 'M'); for (let y = 4; y < 24; y++) L.rect(b - 3 + (a < 40 ? 0 : 0), y, 6, 1, y < 6 ? 'R' : y < 15 ? 'R' : 'T'); } for (let x = 6; x < 87; x++) { const y = Math.round(20 - 6 * Math.sin((x - 6) / 80 * Math.PI)); L.rect(x, y, 1, 5, 'W'); L.set(x, y, 't'); L.set(x, y + 4, 'w'); if (x % 12 < 3) L.rect(x, y - 1, 1, 7, 'T'); } stamp(c, L, 'n'); net(c, 18, 20, 20, 22, 2, f); net(c, 55, 20, 20, 24, 0, f); c.line(46, 18, 46, 24, 'n'); const G = new Cv(W, H); G.put(PW(13, `
    .....zyz.....
    ...zyyyyyz...
    ..zyLLLYYyz..
    ..yL666LYyz..
    ..yL6666Lyz..
    ..yL666LYyz..
    ..yYLLLYoyz..
    ..zoYYYoozz..
    ...zyyyyzz...
    .....zzz.....`), 40 + [0, 1][f], 24); stamp(c, G, 'n'); return c.grid();
}
// ------------------------------------------------------------------ lantern mast: a bare pole with three lamps and a limp pennant
function lanternMast(f) { const W = 44, H = 100, c = new Cv(W, H), M = new Cv(W, H), F = new Cv(W, H); ell(c, 22, H - 4, 10, 2, SH); spar(M, 20, 6, H - 5, 4); yard(M, 5, 18, 34); M.rect(15, H - 12, 14, 7, 'c'); M.rect(15, H - 12, 14, 1, 'q'); M.rect(25, H - 11, 4, 6, 'k'); for (const y of [32, 56]) { M.rect(19, y, 6, 2, 'z'); M.rect(19, y, 3, 1, 'Y'); } stamp(c, M, 'n'); for (let j = 0; j < 26; j++) { const w = 9 - Math.floor(j / 5) + Math.round(Math.sin(j * 0.4 + f * 1.57)); for (let i = 0; i < w; i++) F.set(24 + i, 24 + j, i % 4 === 0 ? 'i' : i % 4 === 2 ? 'j' : 'I'); } stamp(c, F, 'h'); c.line(8, 21, 8, 26, 'n'); c.line(36, 21, 36, 24, 'n'); lampAt(c, 5, 26, f & 1); lampAt(c, 33, 24, (f + 1) & 1); return lampAt(c, 18, 1, f & 1).grid(); }

// ------------------------------------------------------------------ small things
function postLamp(f) { const c = new Cv(24, 44), L = new Cv(24, 44); ell(c, 8, 41, 6, 1.5, SH); spar(L, 6, 6, 40, 4); seg(L, 9, 6, 17, 5, 2, 'W'); L.rect(9, 5, 9, 1, 't'); seg(L, 9, 14, 14, 7, 1, 'w'); for (const y of [20, 22, 24]) { L.rect(5, y, 6, 1, 'T'); L.set(10, y, 'M'); } L.rect(4, 37, 8, 4, 'A'); L.rect(4, 37, 8, 1, 'N'); stamp(c, L, 'n'); c.rect(17, 7, 1, 3, 'n'); return lampAt(c, 14, 10, f).grid(); }
const barrel = (c, x, y, w, h) => { const L = new Cv(c.w, c.h); for (let j = 0; j < h; j++) { const hw = w / 2 + Math.sin(j / h * Math.PI) * 1.3; for (let i = Math.ceil(x - hw); i <= x + hw; i++) { const u = (i - x) / hw; L.set(i, y + j, j === 3 || j === h - 4 ? (u < 0 ? '4' : '2') : mod(i, 4) === 0 ? 'w' : u < -0.5 ? 't' : u < 0.3 ? 'M' : 'W'); } } ell(L, x, y, w / 2, 2.2, (a, b, nx, ny) => ny < -0.2 ? 'W' : 'M'); stamp(c, L, 'n'); };
const barrels = () => { const c = new Cv(36, 32); ell(c, 18, 29, 16, 1.8, SH); barrel(c, 11, 9, 13, 15); barrel(c, 25, 11, 12, 14); barrel(c, 17, 16, 12, 13); return c.grid(); };
const coil = () => { const c = new Cv(28, 20), L = new Cv(28, 20); ell(c, 14, 17, 12, 1.6, SH); for (const [y, r] of [[13, 11], [10, 10], [7, 8.6]]) ell(L, 13.5, y, r, 4, (x, yy, nx, ny) => mod(x + yy * 2, 4) === 0 ? 'W' : ny < 0 ? 'T' : ny < 0.5 ? 't' : 'M'); ell(L, 13.5, 6.6, 4.4, 1.8, 'n'); stamp(c, L, 'n'); put(c, [[22, 16, 'tTtM'], [25, 17, 'tt']]); return c.grid(); };
const floats = () => { const c = new Cv(34, 26); ell(c, 17, 23, 15, 1.7, SH); for (const [x, y, r, q] of [[8, 17, 5.5, 0], [26, 17, 5.5, 1], [17, 17, 6, 0], [12, 10, 5, 1], [22, 9, 5, 0]]) { const L = new Cv(34, 26); ball(L, x, y, r, r, q ? ['c', 'C', 'q'] : GLASS); L.set(x - 2, y - 2, '6'); L.set(x - 1, y - 2, '6'); for (let i = -5; i <= 5; i++) { if (L.get(x + i, y + i) !== '.') L.set(x + i, y + i, 'T'); if (L.get(x + i, y - i + 1) !== '.') L.set(x + i, y - i + 1, 't'); } stamp(c, L, 'h'); } return c.grid(); };
const pots = () => { const c = new Cv(36, 28); ell(c, 18, 25, 16, 1.7, SH); for (const [x, y] of [[2, 13], [18, 13], [10, 3]]) { const L = new Cv(36, 28); for (let j = 0; j < 11; j++) { const n = j < 3 ? 3 - j : 0; for (let i = n; i < 15 - n; i++) L.set(x + i, y + j, j === 0 || j === 10 ? 'M' : i === n || i === 14 - n || i === 7 ? 'W' : mod(i + j, 3) === 0 ? '4' : 'h'); } stamp(c, L, 'n'); } put(c, [[7, 19, 'oR'], [23, 18, 'oRo'], [15, 9, 'Ro']]); return c.grid(); };
const oars = () => { const c = new Cv(34, 44), L = new Cv(34, 44); ell(c, 17, 41, 14, 1.6, SH); L.rect(3, 26, 28, 3, 'W'); L.rect(3, 26, 28, 1, 't'); spar(L, 4, 22, 41, 3); spar(L, 27, 22, 41, 3); stamp(c, L, 'n'); for (const [a, b, k] of [[9, 7, 'R'], [16, 17, 'c'], [24, 26, 'R']]) { const O = new Cv(34, 44); seg(O, a, 39, b, 12, 2, 'M'); O.rect(b - 3, 2, 6, 12, k); O.rect(b - 3, 2, 1, 12, k === 'R' ? 'o' : 'C'); O.rect(b - 3, 9, 6, 2, 'T'); stamp(c, O, 'n'); } return c.grid(); };
const bollard = () => { const c = new Cv(18, 24), L = new Cv(18, 24); ell(c, 9, 21, 7, 1.6, SH); spar(L, 5, 6, 21, 8); L.rect(4, 3, 10, 4, 'N'); L.rect(4, 3, 10, 1, 'T'); L.rect(11, 4, 3, 3, 'A'); stamp(c, L, 'n'); const R = new Cv(18, 24); for (const y of [11, 13, 15]) { R.rect(4, y, 10, 1, 'T'); R.set(13, y, 'M'); } R.line(13, 16, 16, 20, 't'); stamp(c, R, 'n'); return c.grid(); };
const sailRoll = () => { const c = new Cv(44, 22), L = new Cv(44, 22); ell(c, 22, 19, 20, 1.7, SH); for (let x = 3; x < 41; x++) { const h = 11 - (x < 6 ? (6 - x) * 2 : x > 37 ? (x - 37) * 2 : 0); for (let j = 0; j < h; j++) { const v = j / h; L.set(x, 18 - h + j, v < 0.22 ? 'o' : v < 0.6 ? 'R' : v < 0.85 ? 'r' : 'n'); } if (mod(x * 3, 7) === 0) L.set(x, 12, 'r'); } for (const x of [10, 21, 32]) { L.rect(x, 6, 2, 13, 'T'); L.rect(x + 1, 8, 1, 11, 'M'); } ell(L, 39, 13, 2.6, 4.6, 'r'); ell(L, 39, 13, 1.2, 2.4, 'o'); stamp(c, L, 'n'); return c.grid(); };
function stove(f) { const c = new Cv(28, 42), L = new Cv(28, 42); ell(c, 14, 39, 11, 1.7, SH); L.rect(15, 3, 5, 18, '2'); L.rect(15, 3, 2, 18, '4'); L.rect(13, 1, 9, 3, '3'); L.rect(13, 1, 9, 1, '5'); for (let y = 18; y < 36; y++) { const hw = y < 21 ? 7 + (y - 18) : 9.5; for (let x = Math.ceil(13.5 - hw); x <= 13.5 + hw; x++) L.set(x, y, y === 21 || y === 34 ? '4' : x < 8 ? '3' : x < 18 ? '2' : '1'); } L.rect(5, 36, 3, 4, '2'); L.rect(20, 36, 3, 4, '1'); stamp(c, L, 'h'); c.rect(8, 24, 11, 8, 'h'); for (let x = 9; x < 18; x++) { const h = 3 + Math.floor(rnd(x, f, 5) * 4); c.rect(x, 31 - h, 1, h, 'o'); c.rect(x, 31 - Math.max(1, h - 2), 1, Math.max(1, h - 2), 'Y'); } c.rect(9, 30, 9, 1, 'L'); for (let x = 10; x < 18; x += 3) c.rect(x, 24, 1, 8, 'h'); return c.grid(); }

const F2 = [0, 1], F3 = [0, 1, 2], F4 = [0, 1, 2, 3];
export const CH5_SET = {
  c5_deckhouse: T(F3.map(deckhouse), 420, [-43, -18, 86, 18]), c5_wheelhouse: T(F2.map(wheelhouse), 520, [-22, -18, 46, 18]), c5_great_mast: T(F4.map(greatMast), 460, [-8, -7, 16, 7]), c5_derrick: T(F4.map(derrick), 440, [-9, -6, 18, 6], { ax: 29 }), c5_keel_house: T(F2.map(keelHouse), 300, [-43, -16, 86, 16]), c5_oar_arch: T(F2.map(oarArch), 560), c5_lantern_mast: T(F4.map(lanternMast), 400, [-6, -6, 13, 6]),
  c5_post_lamp: T(F2.map(postLamp), 260, [-4, -4, 8, 4], { ax: 8 }), c5_barrels: T([barrels()], 0, [-15, -8, 30, 8]), c5_coil: T([coil()], 0, [-10, -6, 20, 6]), c5_floats: T([floats()], 0, [-14, -7, 28, 7]), c5_pots: T([pots()], 0, [-15, -8, 30, 8]), c5_oars: T([oars()], 0, [-14, -5, 28, 5]), c5_bollard: T([bollard()], 0, [-5, -4, 10, 4]), c5_sail_roll: T([sailRoll()], 0, [-19, -7, 38, 7]), c5_stove: T(F3.map(stove), 170, [-10, -6, 20, 6]),
};
