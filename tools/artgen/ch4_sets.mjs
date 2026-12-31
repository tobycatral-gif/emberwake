// Set pieces and small dressing for the open terraces of the Cinder Vaults (chapter 4). Own designs; imported by ch4.mjs.
// Mood: sooty firebrick and cold iron under snow, orange fire inside, blue bronze running. Light from the top-left. Contact shadow: a.
import { Cv, P, PW, ell, ball, stamp, anim, still, rnd, mod, prop, put, seg, poly } from './c45lib.mjs';
const SH = 'a', col = (u, r) => u < 0.1 ? r[2] : u < 0.26 ? r[3] : u < 0.62 ? r[2] : u < 0.86 ? r[1] : r[0];
const FE = ['1', '2', '3', '4'], BRONZE = ['z', 'y', 'Y', 'L'], BRICK = ['n', 'r', 'R', 'o'];
/** firebrick wall: courses of 4 px, soot rising from below the eaves, right side in shade */
function brick(L, x, y, w, h, s, o = {}) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const row = Math.floor(j / 4), v = j % 4, u = mod(i + row * 4, 8), t = rnd(Math.floor((i + row * 4) / 8), row, s); let k = v === 3 || u === 7 ? 'n' : v === 0 ? (t < 0.22 ? 'r' : 'R') : t > 0.84 ? 'R' : 'r'; if (t < 0.13 && k !== 'n') k = 'A'; if (i > w - 6 && k !== 'n') k = k === 'R' ? 'r' : 'n'; if (i < 1 && k !== 'n') k = 'R'; if (j < (o.soot || 0) + rnd((x + i) >> 1, 1, s) * 5) k = k === 'n' ? '0' : k === 'R' ? 'A' : 'a'; L.set(x + i, y + j, k); } }
function tube(L, x0, x1, y0, y1, r) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) L.set(x, y, col((x - x0) / Math.max(1, x1 - x0), r)); }
/** snow lying on whatever is topmost in L, with icicles at the free edges */
function snow(L, x0, x1, s, deep = 2, dens = 0.8, yMax = 999) { for (let x = x0; x <= x1; x++) { if (rnd(x >> 2, s, 51) > dens) continue; for (let y = 0; y < Math.min(L.h, yMax); y++) if (L.get(x, y) !== '.') { const d = 1 + Math.round(rnd(x >> 1, s, 52) * deep); for (let j = 0; j < d; j++) if (L.get(x, y + j) !== '.') L.set(x, y + j, j === 0 ? '6' : j === d - 1 && d > 1 ? 'f' : 'F'); break; } } }
function icicles(c, x0, x1, y, s, max = 6) { for (let x = x0; x <= x1; x++) if (rnd(x >> 1, s, 53) < 0.42) { const n = 1 + Math.floor(rnd(x >> 1, s, 54) * max) - (x & 1) * 2; for (let j = 0; j < n; j++) c.set(x, y + j, j > 2 ? 'f' : 'F'); } }
/** arched fire mouth, cx = middle, y = foot. hot = ember or cold (blue) */
function mouth(c, cx, y, hw, h, f, s, cold) {
  const R = cold ? ['u', 'b', 'B', 'f', 'F'] : ['n', 'E', 'o', 'Y', 'L'], In = new Cv(c.w, c.h);
  for (let j = 0; j < h; j++) { const top = h - 1 - j, w = top > h - hw - 1 ? hw * Math.sqrt(Math.max(0, 1 - ((top - (h - hw - 1)) / (hw + 0.6)) ** 2)) : hw; for (let i = -Math.floor(w); i <= Math.floor(w); i++) In.set(cx + i, y - top, R[0]); }
  for (let i = -hw; i <= hw; i++) { const fl = h * (0.42 + 0.22 * Math.sin(i * 1.2 + f * 2.1 + s) + 0.14 * Math.sin(i * 2.7 - f * 1.7)); for (let j = 0; j < fl; j++) if (In.get(cx + i, y - j) !== '.') In.set(cx + i, y - j, j < fl * 0.24 ? R[4] : j < fl * 0.5 ? R[3] : j < fl * 0.78 ? R[2] : R[1]); }
  const Fr = new Cv(c.w, c.h); for (let yy = y - h - 2; yy <= y; yy++) for (let x = cx - hw - 3; x <= cx + hw + 3; x++) { if (In.get(x, yy) !== '.') continue; let n = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [2, 0], [-2, 0], [0, 2], [1, 1], [-1, 1]]) if (In.get(x + dx, yy + dy) !== '.') n = true; if (n) Fr.set(x, yy, (x + yy) % 4 === 0 ? 'n' : x < cx ? (cold ? '4' : 'o') : cold ? '3' : 'R'); }
  stamp(c, Fr, 'n'); for (let yy = 0; yy < c.h; yy++) for (let x = 0; x < c.w; x++) if (In.get(x, yy) !== '.') c.set(x, yy, In.get(x, yy)); for (let x = cx - hw + 2; x < cx + hw; x += 4) for (let j = 0; j < h * 0.55; j++) c.set(x, y - j, '0'); c.rect(cx - hw, y - Math.round(h * 0.34), hw * 2 + 1, 1, '0');
}
const puff = (c, x, y, r) => ell(c, x, y, r, r * 0.8, (a, b, nx, ny) => nx + ny < -0.1 ? '4' : nx + ny < 0.8 ? '3' : '2');
function smoke(c, x, y, f, n = 3) { for (let i = 0; i < n; i++) { const k = i + f / n; puff(c, x + Math.round(k * 2.4 + Math.sin(k * 1.8) * 1.5), y - Math.round(k * 4.4), Math.max(1.3, 3.6 - Math.abs(k - 1) * 0.8)); } }
function cage(c, x, y, f) { const G = new Cv(c.w, c.h); G.put(PW(9, f ? `
  ...333...
  ..34443..
  .3oYYYo2.
  .3YL6LY2.
  .3YL66Y2.
  .3oYLYo2.
  .3EoYoE2.
  ..33222..` : `
  ...333...
  ..34443..
  .3oYYoo2.
  .3YL6Yo2.
  .3L66LY2.
  .3YL6Yo2.
  .3EoYoE2.
  ..33222..`), x, y); stamp(c, G, '0'); return c; }
const T = (frames, ms, solid, o = {}) => prop(frames[0][0].length, frames[0].length, o.ax || frames[0][0].length >> 1, o.ay || frames[0].length - 3, solid, { idle: frames.length > 1 ? anim(ms, frames) : still(frames[0]) });

// ------------------------------------------------------------------ foundry hall: saw-tooth roof with lit north-lights, three fire arches, twin stacks
function foundry(f) {
  const W = 108, H = 104, c = new Cv(W, H), L = new Cv(W, H), S = new Cv(W, H); ell(c, 55, H - 4, 51, 2.4, SH);
  for (const [x, y] of [[20, 14], [78, 22]]) { brick(S, x, y, 11, 44, x, { soot: 12 }); S.rect(x - 1, y - 2, 13, 4, '2'); S.rect(x - 1, y - 2, 13, 1, '4'); S.rect(x - 1, y + 14, 13, 2, '2'); S.rect(x - 1, y + 14, 6, 1, '4'); } stamp(c, S, '0'); snow(c, 18, 33, 4, 1, 0.8, 16); smoke(c, 26, 9, f); smoke(c, 84, 17, (f + 1) % 3, 3);
  const wy = 62; brick(L, 6, wy, 96, H - 4 - wy, 9, { soot: 5 }); L.rect(5, H - 9, 98, 5, 'A'); L.rect(5, H - 9, 98, 1, 'N'); for (let x = 12; x < 102; x += 11) L.rect(x, H - 8, 1, 4, 'a');
  for (let q = 0; q < 4; q++) { const x0 = 4 + q * 25; for (let i = 0; i < 26; i++) { const top = Math.round(38 + i * 0.86); for (let y = top; y <= wy + 1; y++) { const v = (y - top) % 5; L.set(x0 + i, y, i < 1 ? '1' : v === 4 ? '1' : v === 0 ? '3' : mod(i + ((y - top) / 5 | 0) * 4, 9) === 8 ? '1' : '2'); } } }
  for (let q = 0; q < 4; q++) { const x0 = 4 + q * 25; L.rect(x0, 38, 8, 25, '1'); for (let y = 41; y < 61; y++) for (let x = x0 + 1; x < x0 + 7; x++) if ((x - x0) !== 4 && (y - 41) % 7 !== 6) L.set(x, y, y < 48 ? (rnd(q, f, 7) < 0.4 ? 'Y' : 'L') : y < 55 ? 'Y' : 'o'); L.rect(x0, 37, 9, 1, '4'); }
  for (let q = 0; q < 4; q++) { const x0 = 4 + q * 25; for (let i = 7; i < 25; i++) { const y = Math.round(38 + i * 0.86); if (rnd(i >> 2, q, 8) < 0.8) { L.set(x0 + i, y, '6'); L.set(x0 + i, y + 1, 'F'); if (rnd(i >> 1, q, 9) < 0.6) L.set(x0 + i, y + 2, 'F'); if (rnd(i >> 1, q, 10) < 0.4) L.set(x0 + i, y + 3, 'f'); } } }
  L.rect(3, wy + 1, 102, 3, '2'); L.rect(3, wy + 1, 102, 1, '4'); L.rect(3, wy + 3, 102, 1, '1'); stamp(c, L, '0'); icicles(c, 5, 103, wy + 5, 12);
  mouth(c, 24, H - 9, 7, 21, f, 1); mouth(c, 54, H - 9, 9, 25, f, 3); mouth(c, 84, H - 9, 7, 21, f, 5);
  for (const x of [38, 69]) cage(c, x - 4, wy + 10, f & 1); const B = new Cv(W, H); B.rect(96, wy + 8, 4, 26, 'y'); B.rect(96, wy + 8, 1, 26, 'Y'); B.rect(99, wy + 8, 1, 26, 'z'); for (const y of [wy + 12, wy + 24]) { B.rect(95, y, 6, 2, 'z'); B.rect(95, y, 3, 1, 'L'); } stamp(c, B, 'z'); return c.grid();
}
// ------------------------------------------------------------------ blast tower: a pot-bellied iron shaft on a brick hearth; blue fire at the crown, blue bronze at the tap
function blast(f) {
  const W = 70, H = 124, c = new Cv(W, H), D = new Cv(W, H), L = new Cv(W, H); ell(c, 35, H - 4, 31, 2.6, SH);
  tube(D, 56, 62, 34, 104, FE); D.rect(38, 30, 25, 7, '3'); D.rect(38, 30, 25, 1, '4'); D.rect(38, 35, 25, 2, '1'); for (const y of [48, 66, 84]) { D.rect(55, y, 9, 3, 'y'); D.rect(55, y, 4, 1, 'L'); D.rect(61, y, 3, 3, 'z'); } stamp(c, D, '0');
  for (let y = 24; y <= 92; y++) { const t = (y - 24) / 68, hw = 10 + 13.5 * Math.sin(Math.min(1, t / 0.68) * Math.PI / 2) - (t > 0.76 ? (t - 0.76) * 30 : 0); for (let x = Math.ceil(33 - hw); x <= Math.floor(33 + hw); x++) { const u = (x - 33 + hw) / (hw * 2); let k = col(u, FE); if ((y - 24) % 14 === 13) k = '1'; if ((y - 24) % 14 === 3 && mod(x, 6) === 1) k = u < 0.6 ? '4' : '3'; L.set(x, y, k); } }
  for (const y of [38, 60, 82]) { const t = (y - 24) / 68, hw = Math.round(11.5 + 13.5 * Math.sin(Math.min(1, t / 0.68) * Math.PI / 2) - (t > 0.76 ? (t - 0.76) * 30 : 0)); for (let j = 0; j < 4; j++) for (let x = 33 - hw; x <= 33 + hw; x++) L.set(x, y + j, j === 0 ? (x < 33 ? 'L' : 'Y') : j === 3 ? 'z' : x < 44 ? 'Y' : 'y'); }
  L.rect(20, 18, 27, 7, '2'); L.rect(20, 18, 27, 2, '4'); L.rect(38, 20, 9, 5, '1'); for (let x = 22; x < 46; x += 4) L.set(x, 22, '4');
  brick(L, 7, 91, 52, H - 95, 31, { soot: 2 }); L.rect(5, 89, 56, 4, '3'); L.rect(5, 89, 56, 1, '4'); L.rect(5, 92, 56, 1, '1'); L.rect(5, H - 8, 56, 4, 'A'); L.rect(5, H - 8, 56, 1, 'N');
  snow(L, 10, 56, 21, 3, 0.55, 60); stamp(c, L, '0'); icicles(c, 7, 59, 94, 22, 5); icicles(c, 14, 52, 86, 23, 4);
  const Fl = new Cv(W, H); for (let i = -9; i <= 9; i++) { const h = (13 - Math.abs(i) * 0.95) * (0.8 + 0.3 * Math.sin(i * 0.9 + f * 2.1) + 0.16 * Math.sin(i * 2.1 - f * 2)); for (let j = 0; j < h; j++) Fl.set(33 + i + Math.round(Math.sin(j * 0.4 + f * 2.1) * j * 0.12), 17 - j, j < h * 0.3 ? '6' : j < h * 0.55 ? 'F' : j < h * 0.8 ? 'f' : 'B'); } stamp(c, Fl, 'b');
  mouth(c, 33, H - 9, 8, 18, f, 2, true); const G = new Cv(W, H); for (let j = 0; j < 7; j++) { const w = 7 + j * 1.1; for (let i = -Math.floor(w); i <= w; i++) G.set(33 + i, H - 10 + j, Math.abs(i) > w - 2 ? 'z' : ((i + j * 2 + f * 3) % 7 + 7) % 7 < 2 ? '6' : Math.abs(i) < w * 0.5 ? 'F' : 'f'); } stamp(c, G, 'n');
  const E = new Cv(W, H); ell(E, 33, 72, 5, 5, 'z'); ell(E, 33, 72, 3.6, 3.6, (x, y, nx, ny) => nx + ny < 0 ? '6' : 'T'); E.line(33, 72, 33 + [2, 3, 2][f], 70, 'E'); stamp(c, E, 'n'); cage(c, 8, 97, f & 1); cage(c, 49, 97, (f + 1) & 1); return c.grid();
}
// ------------------------------------------------------------------ ladle crane: a trestle with a swinging ladle of blue bronze
function crane(f) {
  const W = 76, H = 100, c = new Cv(W, H), L = new Cv(W, H), s = [0, 2, 0, -2][f]; ell(c, 14, H - 4, 11, 1.8, SH); ell(c, 62, H - 4, 11, 1.8, SH);
  for (const x of [14, 62]) { seg(L, x, 16, x - 7, H - 5, 3, '2'); seg(L, x, 16, x + 7, H - 5, 3, '3'); L.rect(x - 5, 52, 11, 2, '4'); L.rect(x - 5, 54, 11, 1, '1'); L.rect(x - 4, 36, 8, 2, '3'); L.rect(x - 10, H - 6, 7, 3, '2'); L.rect(x + 4, H - 6, 7, 3, '2'); }
  L.rect(4, 9, 68, 7, '2'); L.rect(4, 9, 68, 1, '4'); L.rect(4, 10, 68, 1, '3'); L.rect(4, 14, 68, 2, '1'); for (let x = 8; x < 70; x += 6) L.set(x, 12, '4'); L.rect(32, 5, 13, 12, 'y'); L.rect(32, 5, 13, 2, 'L'); L.rect(41, 7, 4, 10, 'z'); ell(L, 38, 12, 3, 3, 'z'); L.set(37, 11, 'L'); snow(L, 3, 73, 33, 2, 0.75, 30); stamp(c, L, '0'); icicles(c, 5, 71, 17, 35, 4);
  for (let y = 18; y < 42; y += 4) { const x = 38 + Math.round(s * (y - 18) / 24); put(c, [[x - 1, y, '044'], [x - 1, y + 1, '4.3'], [x - 1, y + 2, '043']]); }
  const G = new Cv(W, H); for (let y = 46; y <= 67; y++) { const t = (y - 46) / 21, hw = 14 - t * t * 5; for (let x = Math.ceil(38 - hw); x <= Math.floor(38 + hw); x++) { const u = (x - 38 + hw) / (hw * 2); G.set(x + s, y, y === 53 || y === 62 ? (u < 0.5 ? 'Y' : 'z') : y === 54 ? 'y' : col(u, FE)); } }
  ell(G, 38 + s, 46, 14, 3.6, (x, y, nx, ny) => ny < -0.35 ? '4' : '3'); ell(G, 38 + s, 46, 11.6, 2.4, (x, y) => { const q = Math.sin(x * 0.8 + f * 1.6); return q > 0.75 ? 'F' : q > -0.1 ? 'f' : 'B'; }); seg(G, 24 + s, 46, 37 + s, 40, 2, '3'); seg(G, 52 + s, 46, 39 + s, 40, 2, '2'); stamp(c, G, '0'); c.rect(50 + s, 48, 3, 5, 'f'); c.rect(51 + s, 48, 1, 8 + f % 2 * 3, 'F'); return c.grid();
}
// ------------------------------------------------------------------ vault arch: brick piers under an iron furnace-door lintel; the way between areas (walk through)
function arch(f) {
  const W = 92, H = 86, c = new Cv(W, H), L = new Cv(W, H), B = new Cv(W, H); ell(c, 13, H - 4, 12, 2, SH); ell(c, 79, H - 4, 12, 2, SH);
  for (const x of [4, 71]) { brick(L, x, 26, 17, 54, x + 3, { soot: 3 }); L.rect(x - 2, H - 9, 21, 5, 'A'); L.rect(x - 2, H - 9, 21, 1, 'N'); L.rect(x - 2, 23, 21, 5, '3'); L.rect(x - 2, 23, 21, 1, '4'); L.rect(x - 2, 27, 21, 1, '1'); } stamp(c, L, '0');
  for (let x = 1; x < 91; x++) { const u = (x - 45.5) / 45, y = Math.round(22 - 15 * Math.sqrt(Math.max(0, 1 - u * u))); for (let j = 0; j < 11; j++) B.set(x, y + j, j === 0 ? '4' : j < 3 ? '3' : j < 8 ? '2' : '1'); if (x % 9 === 1) { B.set(x, y + 5, '4'); B.set(x + 1, y + 5, '1'); } } stamp(c, B, '0');
  const G = new Cv(W, H); ell(G, 45.5, 13, 7, 7, 'z'); ell(G, 45.5, 13, 5.4, 5.4, 'y'); G.put(PW(7, `
    ...L...
    ..LY...
    .LY6L..
    .Y66LY.
    .oL6Yo.
    ..oYo..`), 42, 10); stamp(c, G, 'n'); snow(c, 2, 90, 41, 2, 0.6, 24); icicles(c, 21, 70, 21, 44, 6);
  for (const [x, y] of [[8, 38], [75, 38]]) cage(c, x, y, f); return c.grid();
}
// ------------------------------------------------------------------ the lungs: two great bellows breathing in turn into one bronze pipe
function lungs(f) {
  const W = 78, H = 66, c = new Cv(W, H), Fr = new Cv(W, H); ell(c, 38, H - 4, 35, 2.2, SH);
  for (const x of [5, 36, 69]) { Fr.rect(x, 10, 4, H - 15, 'W'); Fr.rect(x, 10, 1, H - 15, 't'); Fr.rect(x + 3, 10, 1, H - 15, 'w'); } Fr.rect(2, 8, 74, 5, 'W'); Fr.rect(2, 8, 74, 1, 't'); Fr.rect(2, 12, 74, 1, 'w'); snow(Fr, 2, 75, 61, 2, 0.8, 14); stamp(c, Fr, 'n'); icicles(c, 3, 74, 14, 62, 3);
  [[10, [0, 1, 2, 1][f]], [41, [2, 1, 0, 1][f]]].forEach(([x, o]) => { const top = 32 - o * 6, B = new Cv(W, H), D = new Cv(W, H); for (let y = top; y < 52; y++) { const v = (y - top) % 5, n = v === 4 ? 2 : v === 0 || v === 3 ? 1 : 0; for (let i = n; i < 25 - n; i++) B.set(x + i, y, v === 4 ? 'w' : i < 5 ? 'M' : i > 19 ? 'w' : v === 1 ? 'M' : 'W'); } stamp(c, B, 'n');
    D.rect(x - 1, top - 5, 27, 5, 'M'); D.rect(x - 1, top - 5, 27, 1, 'T'); D.rect(x - 1, top - 1, 27, 1, 'w'); for (let i = 2; i < 26; i += 6) { D.set(x + i, top - 3, 'L'); D.set(x + i, top - 2, 'z'); } D.rect(x + 10, 13, 4, Math.max(1, top - 18), '3'); D.rect(x + 10, 13, 1, Math.max(1, top - 18), '4'); stamp(c, D, 'n'); });
  const Pp = new Cv(W, H); Pp.rect(7, 52, 62, 7, 'y'); Pp.rect(7, 52, 62, 2, 'Y'); Pp.rect(7, 57, 62, 2, 'z'); for (const x of [10, 36, 62]) { Pp.rect(x, 51, 4, 9, 'y'); Pp.rect(x, 51, 1, 9, 'L'); Pp.rect(x + 3, 51, 1, 9, 'z'); } stamp(c, Pp, 'n'); if (f & 1) put(c, [[70, 54, 'F.f'], [71, 56, 'fF']]); else put(c, [[70, 55, 'f']]); return c.grid();
}
// ------------------------------------------------------------------ stack: a lone tapering chimney with a glowing throat
function stack(f) { const W = 34, H = 104, c = new Cv(W, H), L = new Cv(W, H); ell(c, 17, H - 4, 14, 2, SH); for (let y = 16; y < H - 4; y++) { const hw = 7 + (y - 16) * 0.045, R = new Cv(1, 1); const x0 = Math.round(16.5 - hw), w = Math.round(hw * 2); const row = Math.floor(y / 4), v = y % 4; for (let i = 0; i < w; i++) { const u = mod(i + row * 4, 8), t = rnd(Math.floor((i + row * 4) / 8), row, 71); let k = v === 3 || u === 7 ? 'n' : v === 0 && t > 0.3 ? 'R' : 'r'; if (i > w - 5) k = k === 'R' ? 'r' : 'n'; if (y < 34 - rnd(i >> 1, 1, 4) * 8) k = k === 'n' ? '0' : k === 'R' ? 'A' : 'a'; L.set(x0 + i, y, k); } }
  for (const y of [38, 62]) { L.rect(6, y, 21, 3, '2'); L.rect(6, y, 21, 1, '4'); L.rect(22, y + 1, 5, 2, '1'); } L.rect(7, 11, 20, 6, '2'); L.rect(7, 11, 20, 1, '4'); L.rect(21, 12, 6, 5, '1'); L.rect(4, H - 13, 25, 9, 'A'); L.rect(4, H - 13, 25, 1, 'N'); L.rect(23, H - 12, 6, 8, 'a'); stamp(c, L, '0'); c.rect(9, 10, 16, 1, 'E'); c.rect(11, 10, 11, 1, f === 1 ? 'Y' : 'o'); snow(c, 4, 9, 72, 1, 1, 14); smoke(c, 18, 7, f); mouth(c, 16, H - 6, 4, 9, f, 4); return c.grid(); }

// ------------------------------------------------------------------ smithy: a low gabled workshop with an open glowing front
function smithy(f) {
  const W = 72, H = 72, c = new Cv(W, H), S = new Cv(W, H), L = new Cv(W, H), mx = 34; ell(c, 36, H - 4, 32, 2.2, SH); brick(S, 50, 8, 9, 30, 15, { soot: 9 }); S.rect(49, 6, 11, 3, '2'); S.rect(49, 6, 11, 1, '4'); stamp(c, S, '0'); smoke(c, 54, 3, f, 2);
  brick(L, 7, 38, 55, H - 42, 17, { soot: 3 }); L.rect(5, H - 9, 59, 5, 'A'); L.rect(5, H - 9, 59, 1, 'N');
  for (let y = 14; y <= 41; y++) { const r = (y - 14) * 1.16 + 2; for (let x = Math.ceil(mx - r); x <= mx + r; x++) { const e = r - Math.abs(x - mx); if (e < 6.5) L.set(x, y, e < 1 ? (x < mx ? '4' : '1') : (y + (e | 0)) % 5 === 0 ? '1' : x < mx ? '3' : '2'); else if (y < 40) { const v = (y - 1) % 4, u = mod(x + (y >> 2) * 4, 8); L.set(x, y, v === 3 || u === 7 ? 'n' : v === 0 ? 'R' : 'r'); } } }
  for (let y = 14; y < 40; y++) { const r = (y - 14) * 1.16 + 2; for (const q of [-1, 1]) { const x = Math.round(mx + q * r); if (rnd(y >> 1, q + 2, 19) < 0.85) { L.set(x, y, '6'); L.set(x - q, y, 'F'); if (rnd(y, q, 20) < 0.5) L.set(x - q * 2, y, 'f'); } } } stamp(c, L, '0'); icicles(c, 3, 13, 43, 18, 4); icicles(c, 55, 65, 43, 19, 4);
  const Wn = new Cv(W, H); ell(Wn, mx, 30, 5, 5, 'y'); ell(Wn, mx, 30, 3.6, 3.6, (x, y) => x === mx || y === 30 ? 'z' : (x + y + f) % 3 ? 'Y' : 'L'); stamp(c, Wn, 'z'); mouth(c, 34, H - 9, 11, 20, f, 6); const Av = new Cv(W, H); put(Av, [[29, H - 14, '4444444443'], [27, H - 13, '333333322'], [31, H - 12, '3222'], [30, H - 11, '333222'], [29, H - 10, '33322222']]); stamp(c, Av, '0');
  cage(c, 9, 44, f & 1); cage(c, 51, 44, (f + 1) & 1); return c.grid();
}
// ------------------------------------------------------------------ tipple: a snow-roofed coal hopper on timber legs, dribbling live coal down its chute
function tipple(f) {
  const W = 68, H = 94, c = new Cv(W, H), Lg = new Cv(W, H), Cc = new Cv(W, H); let L = new Cv(W, H); ell(c, 34, H - 4, 30, 2.4, SH);
  for (const x of [17, 51]) { seg(Lg, x, 44, x + (x < 30 ? -4 : 4), H - 5, 4, 'W'); seg(Lg, x - 1, 44, x - 1 + (x < 30 ? -4 : 4), H - 5, 1, 't'); } seg(Lg, 16, 52, 52, 84, 2, 'w'); seg(Lg, 52, 52, 16, 84, 2, 'W'); Lg.rect(13, 66, 43, 3, 'W'); Lg.rect(13, 66, 43, 1, 't'); stamp(c, Lg, 'n');
  L.rect(11, 22, 46, 20, 'W'); for (let y = 22; y < 42; y++) for (let x = 11; x < 57; x++) { const v = (y - 22) % 5; L.set(x, y, x > 50 ? (v === 4 ? 'n' : 'w') : v === 4 ? 'w' : v === 0 ? 'M' : 'W'); } for (const x of [11, 32, 54]) { L.rect(x, 22, 3, 20, '2'); L.rect(x, 22, 1, 20, '4'); } for (let y = 42; y < 54; y++) { const k = (y - 42) * 1.25; for (let x = Math.ceil(13 + k); x <= 54 - k; x++) L.set(x, y, col((x - 13 - k) / (42 - k * 2), FE)); }
  for (let y = 6; y < 24; y++) { const r = (y - 6) * 1.5 + 2; for (let x = Math.ceil(33.5 - r); x <= 33.5 + r; x++) L.set(x, y, y > 21 ? '1' : (y - 6) % 4 === 3 ? '1' : x < 33 ? '3' : '2'); } for (let y = 6; y < 20; y++) { const r = (y - 6) * 1.5 + 2; for (let x = Math.ceil(33.5 - r); x <= 33.5 + r; x++) if (rnd(x >> 2, y >> 1, 23) < 0.95 - (y - 6) * 0.055) L.set(x, y, y < 8 || rnd(x, y, 24) < 0.3 ? '6' : x > 38 ? 'f' : 'F'); } stamp(c, L, 'n'); icicles(c, 7, 60, 25, 25, 5);
  seg(L = new Cv(W, H), 33, 54, 22, 74, 5, '2'); seg(L, 31, 54, 20, 74, 1, '4'); stamp(c, L, '0'); for (const [x, y, r] of [[14, 87, 5], [28, 87, 5], [21, 84, 6], [21, 79, 4]]) ell(Cc, x, y, r, r * 0.75, (a, b, nx, ny) => nx * 0.6 + ny * 0.8 < -0.4 ? '3' : ny < 0.3 ? 'a' : '1'); stamp(c, Cc, '0'); for (let i = 0; i < 4; i++) { const k = ((i * 5 + f * 3) % 18) / 18; put(c, [[32 - k * 11, 55 + k * 20, k > 0.5 ? 'E' : 'o']]); } put(c, [[18, 80 + f, 'oE'], [24, 85, f ? 'Yo' : 'E'], [13, 87, f === 2 ? 'oY' : 'rE'], [28, 86, 'E']]);
  const R = new Cv(W, H); ell(R, 33, 32, 5, 5, 'z'); ell(R, 33, 32, 3.5, 3.5, 'Y'); R.put(P(`.E.\nEYE\n.E.`), 32, 31); stamp(c, R, 'n'); return cage(c, 47, 54, f & 1).grid();
}

// ------------------------------------------------------------------ small things
function hookLamp(f) { const c = new Cv(24, 44), L = new Cv(24, 44); ell(c, 8, 41, 6, 1.5, SH); L.rect(6, 6, 3, 34, '2'); L.rect(6, 6, 1, 34, '4'); L.rect(8, 6, 1, 34, '1'); L.rect(3, 37, 9, 4, 'A'); L.rect(3, 37, 9, 1, 'N'); seg(L, 7, 6, 12, 3, 2, '3'); seg(L, 12, 3, 17, 5, 2, '3'); L.rect(17, 6, 1, 3, '4'); L.rect(5, 20, 5, 2, 'y'); L.rect(5, 20, 2, 1, 'L'); L.set(11, 2, '6'); L.set(12, 2, 'F'); L.set(7, 5, 'F'); stamp(c, L, '0'); return cage(c, 13, 9, f).grid(); }
function brazier(f) { const c = new Cv(26, 32), L = new Cv(26, 32), Fl = new Cv(26, 32); ell(c, 13, 29, 10, 1.7, SH); seg(L, 7, 20, 4, 28, 2, '2'); seg(L, 18, 20, 21, 28, 2, '1'); seg(L, 13, 20, 13, 28, 2, '3'); for (let y = 14; y < 21; y++) { const hw = 10 - (y - 14) * 0.6; for (let x = Math.ceil(12.5 - hw); x <= 12.5 + hw; x++) L.set(x, y, y === 14 ? '4' : y > 15 && (x + y) % 4 === 0 ? 'E' : x < 8 ? '3' : x < 17 ? '2' : '1'); } stamp(c, L, '0');
  for (let i = -8; i <= 8; i++) { const h = (12 - Math.abs(i) * 1.1) * (0.8 + 0.34 * Math.sin(i * 0.9 + f * 2.1) + 0.14 * Math.sin(i * 2.3 - f)); for (let j = 0; j < h; j++) Fl.set(12.5 + i, 13 - j, j < h * 0.28 ? '6' : j < h * 0.5 ? 'L' : j < h * 0.72 ? 'Y' : j < h * 0.9 ? 'o' : 'E'); } stamp(c, Fl, null); return c.grid(); }
function coalHeap(f) { const c = new Cv(40, 26), L = new Cv(40, 26); ell(c, 20, 23, 18, 1.8, SH); const B = [[8, 18, 5], [32, 18, 5], [20, 18, 7], [14, 13, 5], [26, 13, 5], [20, 8, 5], [5, 21, 3], [36, 21, 3]]; for (const [x, y, r] of B) { const S = new Cv(40, 26); ell(S, x, y, r, r * 0.8, (a, b, nx, ny) => { const d = nx * 0.6 + ny * 0.8; return d < -0.5 ? '3' : d < -0.1 ? '2' : d < 0.5 ? 'a' : '1'; }); stamp(L, S, '0'); } stamp(c, L, '0'); [[11, 16], [17, 20], [23, 11], [29, 17], [19, 14], [26, 21]].forEach(([x, y], i) => { const h = (i + f) % 3; put(c, [[x, y, h ? 'oE' : 'Yo'], [x + 1, y + 1, h === 2 ? 'r' : 'E']]); }); put(c, [[17, 4, 'FF6F'], [15, 5, 'F'], [10, 9, 'FF']]); return c.grid(); }
function ice(seed, emb) { const W = 34, H = 34, c = new Cv(W, H); ell(c, 17, 31, 14, 1.9, SH); for (const [x, h, w, t] of seed ? [[6, 9, 6, -0.3], [27, 13, 6, 0.3], [12, 21, 7, -0.12], [21, 17, 7, 0.14], [16, 9, 6, 0]] : [[8, 16, 6, -0.25], [25, 11, 6, 0.32], [17, 27, 9, 0.03], [13, 8, 5, -0.1], [22, 8, 5, 0.1]]) { const S = new Cv(W, H); for (let j = 0; j < h; j++) { const k = j / h, hw = w / 2 * Math.min(1, k / 0.35); for (let i = -Math.floor(hw); i <= Math.floor(hw); i++) S.set(x + i + Math.round((h - j) * t), 31 - h + j, i < -0.3 * hw ? '6' : i < hw * 0.35 ? 'F' : i < hw * 0.8 ? 'f' : 'B'); } stamp(c, S, 'b'); } if (emb) put(c, [[16, 22, 'EoE'], [15, 23, 'EoYoE'], [16, 24, 'oLo'], [16, 25, 'EoE']]); return c.grid(); }
function moulds(f) { const c = new Cv(46, 24), L = new Cv(46, 24); ell(c, 23, 21, 21, 1.8, SH); L.rect(3, 6, 40, 14, '2'); L.rect(3, 6, 40, 1, '4'); L.rect(3, 15, 40, 5, '1'); L.rect(3, 15, 40, 1, '3'); stamp(c, L, '0'); for (let i = 0; i < 4; i++) { const x = 5 + i * 10; c.rect(x, 8, 7, 6, '0'); const h = (i + f) % 4; c.rect(x + 1, 9, 5, 4, i === 3 ? 'y' : 'B'); c.rect(x + 1, 9, 5, 2, i === 3 ? 'Y' : 'f'); c.rect(x + 1 + h % 3, 10, 2, 1, i === 3 ? 'L' : '6'); } put(c, [[4, 5, 'FF6FF'], [30, 5, 'F6FF'], [40, 5, 'FF']]); return c.grid(); }
function quench(f) { const c = new Cv(26, 32), L = new Cv(26, 32); ell(c, 13, 29, 10, 1.6, SH); for (let y = 14; y < 29; y++) { const hw = 8.6 + Math.sin((y - 14) / 15 * Math.PI) * 1.6; for (let x = Math.ceil(12.5 - hw); x <= 12.5 + hw; x++) { const u = (x - 12.5 + hw) / (hw * 2); L.set(x, y, y === 17 || y === 25 ? (u < 0.5 ? '4' : '2') : mod(x, 4) === 0 ? 'w' : col(u, ['n', 'w', 'W', 'M'])); } } ell(L, 12.5, 14, 8.6, 2.8, 'w'); ell(L, 12.5, 14, 7.2, 2, (x, y, nx, ny) => ny < 0 ? 'b' : 'B'); stamp(c, L, 'n'); seg(c, 16, 13, 20, 3, 2, '3'); c.set(20, 2, '4'); c.set(16, 13, 'E'); c.set(17, 12, 'o'); for (let i = 0; i < 3; i++) { const k = (i + f / 3) % 3; ell(c, 9 + Math.sin(k * 2 + i) * 2, 11 - k * 3.6, 2.5 - k * 0.55, 1.9 - k * 0.4, k < 1 ? '6' : k < 2 ? '5' : '4'); } return c.grid(); }
const tools = () => { const c = new Cv(34, 34), L = new Cv(34, 34); ell(c, 17, 31, 15, 1.6, SH); L.rect(3, 8, 3, 23, 'W'); L.rect(3, 8, 1, 23, 't'); L.rect(28, 8, 3, 23, 'W'); L.rect(30, 8, 1, 23, 'w'); L.rect(1, 10, 32, 3, 'W'); L.rect(1, 10, 32, 1, 't'); stamp(c, L, 'n'); const G = new Cv(34, 34); G.rect(9, 12, 2, 14, 'M'); G.rect(7, 24, 6, 4, '3'); G.rect(7, 24, 6, 1, '4'); seg(G, 16, 12, 14, 27, 1, '4'); seg(G, 16, 12, 18, 27, 1, '3'); G.rect(15, 18, 3, 2, '2'); G.rect(23, 12, 2, 11, 'M'); ell(G, 24, 25, 3, 3, '3'); G.set(23, 23, '4'); stamp(c, G, '0'); put(c, [[2, 9, 'F6FFF'], [14, 9, 'FFF'], [24, 9, 'F6FFFF']]); return c.grid(); };
function valve(f) { const c = new Cv(30, 38), L = new Cv(30, 38); ell(c, 13, 35, 10, 1.6, SH); tube(L, 9, 15, 10, 34, BRONZE); L.rect(7, 30, 11, 4, 'y'); L.rect(7, 30, 11, 1, 'L'); L.rect(7, 33, 11, 1, 'z'); L.rect(7, 14, 11, 3, 'y'); L.rect(7, 14, 6, 1, 'L'); L.rect(15, 19, 8, 5, 'y'); L.rect(15, 19, 8, 1, 'Y'); L.rect(22, 18, 3, 7, 'z'); L.rect(22, 18, 1, 7, 'Y'); L.rect(9, 7, 7, 4, 'y'); L.rect(9, 7, 4, 1, 'L'); stamp(c, L, 'n'); const R = new Cv(30, 38); ell(R, 12.5, 23, 5, 5, 'R'); ell(R, 12.5, 23, 3, 3, 'n'); R.rect(12, 18, 1, 11, 'o'); R.rect(8, 23, 10, 1, 'o'); R.rect(12, 22, 2, 2, 'Y'); stamp(c, R, 'n'); for (let i = 0; i < 3; i++) { const k = (i + f / 3) % 3; ell(c, 25 + k * 1.2, 20 - k * 4.6, 1.8 + k * 0.5, 1.5 + k * 0.4, k < 1 ? '6' : k < 2 ? '5' : '4'); } put(c, [[9, 6, 'F6F'], [7, 13, 'F']]); return c.grid(); }
const bollard = () => { const c = new Cv(18, 26), L = new Cv(18, 26); ell(c, 9, 23, 7, 1.6, SH); tube(L, 5, 12, 8, 22, FE); L.rect(3, 4, 12, 5, '3'); L.rect(3, 4, 12, 1, '6'); L.rect(11, 5, 4, 4, '2'); L.rect(4, 20, 10, 3, '2'); L.rect(4, 20, 5, 1, '4'); stamp(c, L, '0'); put(c, [[3, 13, '0440440440'], [3, 14, '4004004004'], [3, 15, '0330330330'], [13, 16, '44'], [14, 17, '4.4'], [15, 18, '33']]); return c.grid(); };

const F3 = [0, 1, 2], F4 = [0, 1, 2, 3], F2 = [0, 1];
export const CH4_SET = {
  c4_foundry: T(F3.map(foundry), 170, [-48, -20, 96, 20]), c4_blast: T(F3.map(blast), 150, [-28, -18, 56, 18]), c4_crane: T(F4.map(crane), 320, [-34, -6, 68, 6]), c4_arch: T(F2.map(arch), 260), c4_lungs: T(F4.map(lungs), 480, [-33, -12, 66, 12]), c4_stack: T(F3.map(stack), 210, [-12, -9, 25, 9]),
  c4_smithy: T(F3.map(smithy), 180, [-28, -18, 56, 18]), c4_tipple: T(F3.map(tipple), 170, [-26, -13, 46, 13]),
  c4_hook_lamp: T(F2.map(hookLamp), 230, [-4, -4, 8, 4], { ax: 8 }), c4_brazier: T(F3.map(brazier), 130, [-8, -5, 16, 5]), c4_coal_heap: T(F3.map(coalHeap), 420, [-17, -8, 34, 8]), c4_ice: T([ice(0, true)], 0, [-12, -6, 24, 6]), c4_ice_b: T([ice(1)], 0, [-12, -6, 24, 6]), c4_moulds: T(F4.map(moulds), 300, [-20, -12, 40, 12]), c4_quench: T(F3.map(quench), 200, [-9, -6, 18, 6]), c4_tools: T([tools()], 0, [-15, -4, 30, 4]), c4_valve: T(F3.map(valve), 190, [-7, -5, 14, 5]), c4_bollard: T([bollard()], 0, [-5, -4, 10, 4]),
};
