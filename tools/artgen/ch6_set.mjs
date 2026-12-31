// The Undertide (chapter 6): set pieces, dressing and flat floor art for the terrace maps. Built by build_ch6.mjs into src/art/ch6.js.
// The first Saltern was a city of stone drums under scallop-shell domes. Body a A N V (warm stone, drowned), iron 1 2 3 with rust r R,
// bone N V T, frost F f B on upper edges. Gold and ember only where something still burns. Light from the top-left, contact shadow u.
// Flat floor art (c6_fl_*) is cut into 8 px strips so Kes always sorts on top of it and it never pops at the screen edge.
import { Cv, P, ell, ball, stamp, anim, still, rnd, mod, prop } from './envlib.mjs';
import { M, mbez, mell, mrect, mpoly, mget, shade, rime, put } from './ch6_lib.mjs';
const BONE = ['N', 'V', 'T'], IRON = ['1', '2', '3'];
const rec = (g, solid, ay = 3) => prop(g[0].length, g.length, g[0].length >> 1, g.length - ay, solid, { idle: still(g) });
const mov = (fr, ms, solid, ay = 3) => prop(fr[0][0].length, fr[0].length, fr[0][0].length >> 1, fr[0].length - ay, solid, { idle: anim(ms, fr) });

// ------------------------------------------------------------------ masonry kit
/** coursed stone; round = shade it as an upright drum */
function stone(L, x, y, w, h, s, o = {}) {
  const ch = o.course || 6, bw = o.block || 12;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const row = Math.floor(j / ch), v = j % ch, u = mod(i + row * 5 + (o.off || 0), bw), t = i / (w - 1), id = Math.floor((i + row * 5) / bw), r = rnd(id, row, s);
    let k = o.round ? (t < 0.06 ? 'N' : t < 0.2 ? 'V' : t < 0.42 ? 'N' : t < 0.76 ? 'A' : 'a') : (i < 2 ? 'V' : i > w - 5 ? 'a' : r < 0.22 ? 'A' : 'N');
    if (v === ch - 1 || u === bw - 1) k = k === 'V' || k === 'N' ? 'A' : k === 'A' ? 'a' : '1';
    else if (v === 0 && k === 'N' && r > 0.3) k = 'V'; else if (k === 'N' && r > 0.9) k = 'V'; else if (k === 'N' && r < 0.12) k = 'A';
    if (j > h - 9 && rnd(i >> 1, j, s + 5) < (j - h + 10) / 13) k = k === 'V' ? 'A' : k === 'N' ? 'a' : '1';            // dark wet foot
    L.set(x + i, y + j, k);
  }
}
function band(L, x, y, w, h = 4) { L.rect(x, y, w, h, 'N'); L.rect(x, y, w, 1, 'T'); L.rect(x, y + h - 1, w, 1, 'a'); L.rect(x + Math.round(w * 0.74), y + 1, Math.ceil(w * 0.26), h - 1, 'A'); for (let i = 0; i < w; i++) if (rnd(i, y, 3) < 0.55) L.set(x + i, y, 'F'); }
/** scallop-shell dome: ribs fan from the foot to the rim */
function shellDome(L, cx, by, rx, ry, seed, hole) {
  for (let y = Math.floor(by - ry); y <= by; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const nx = (x - cx) / rx, ny = (by - y) / ry, d = nx * nx + ny * ny; if (d > 1) continue;
    const a = Math.atan2(ny + 0.12, nx) / Math.PI, n = rx > 20 ? 11 : 7, f = a * n, u = f - Math.floor(f), ring = Math.floor(Math.sqrt(d) * ry / 7), rv = (Math.sqrt(d) * ry) % 7;
    const lit = nx * 0.75 - ny * 0.65; let k = lit < -0.55 ? 3 : lit < 0.0 ? 2 : lit < 0.45 ? 1 : 0;
    if (u < 0.16) k -= 1.6; else if (u < 0.4) k += 0.8; if (rv < 1 && ring > 0) k -= 0.9; if (rnd(Math.floor(f), ring, seed) < 0.16) k -= 0.7;
    L.set(x, y, ['1', 'u', 'U', '2', 'H', '4'][Math.max(0, Math.min(5, Math.round(k + 1.4)))]);
  }
  for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(by - ry - 1); y <= by; y++) if (L.get(x, y) !== '.') { const n = (x < cx + rx * 0.45 ? 2 : 1) + (rnd(x >> 1, 1, seed) < 0.4 ? 2 : 0); for (let j = 0; j < n; j++) if (rnd(x >> 1, 3, seed) < 0.86) L.set(x, y + j, j < n - 1 ? 'F' : 'f'); break; }
  if (hole) { const [hx, hy, hr] = hole; ell(L, hx, hy, hr, hr * 0.8, (x, y, nx, ny) => ny < -0.45 ? '0' : rnd(x, y, 6) < 0.05 ? 'b' : '0'); for (let i = 0; i < 5; i++) L.line(hx - hr + i * hr * 0.5, hy + hr * 0.6, hx - hr + i * hr * 0.5 + 1, hy - hr * 0.3 - rnd(i, 1, 9) * 3, i & 1 ? '2' : 'A'); }
}
function oculus(L, cx, cy, r, lit) { ell(L, cx, cy, r + 2, r + 2, (x, y, nx, ny) => nx + ny < 0 ? 'V' : 'A'); ell(L, cx, cy, r, r, lit ? (x, y, nx, ny) => { const d = Math.hypot(nx, ny); return d < 0.42 ? 'L' : d < 0.75 ? 'Y' : 'o'; } : (x, y, nx, ny) => nx + ny < -0.5 ? '0' : nx + ny > 0.8 ? 'b' : 'u'); L.rect(cx, cy - r, 1, r * 2 + 1, lit ? 'r' : '1'); L.rect(cx - r, cy, r * 2 + 1, 1, lit ? 'r' : '1'); }
function archDoor(L, cx, by, hw, h, lit) { for (let y = by - h - 2; y <= by; y++) for (let x = cx - hw - 3; x <= cx + hw + 3; x++) { const top = by - h + hw, dx = x - cx, in1 = y >= top ? Math.abs(dx) <= hw : Math.hypot(dx, y - top) <= hw + 0.3, in2 = y >= top ? Math.abs(dx) <= hw + 3 : Math.hypot(dx, y - top) <= hw + 3.3; if (in1) L.set(x, y, lit ? (by - y < 4 ? 'o' : by - y < 9 && Math.abs(dx) < hw - 1 ? 'R' : by - y < 13 ? 'r' : 'n') : y < top - hw + 3 ? '0' : rnd(x, y, 4) < 0.03 ? 'b' : '0'); else if (in2) L.set(x, y, dx < 0 || y < top - hw ? (mod(y + x, 5) === 0 ? 'A' : 'V') : (mod(y, 5) === 0 ? 'a' : 'N')); } }
const barnacles = (c, list) => { for (const [x, y, s] of list) c.put(P(s ? `.33.\n3114\n2113\n.22.` : `.3.\n314\n.2.`), x, y); };
const icicles = (c, x, y, w, s, p = 0.4) => { for (let i = 0; i < w; i++) { if (rnd(i >> 1, 1, s) > p) continue; const n = 2 + Math.floor(rnd(i >> 1, 2, s) * 6) - (i & 1) * 2; for (let j = 0; j < n; j++) if (c.get(x + i, y + j) !== '.' || j < 9) c.set(x + i, y + j, j < n * 0.4 ? 'F' : j < n * 0.75 ? 'f' : 'B'); } };
const weed = (c, x, y, h, s) => { for (let j = 0; j < h; j++) { const X = x + Math.round(Math.sin(j * 0.5 + s) * 1.4); c.set(X, y - j, j % 3 ? 'c' : 'H'); if (j % 4 === 1) c.set(X + (j & 4 ? 1 : -1), y - j, 'c'); } };

// ------------------------------------------------------------------ drowned houses
function shellHouse(o) {
  const W = o.w + 16, H = o.wallH + o.dome + 16, c = new Cv(W, H), L = new Cv(W, H), x = 8, cx = W >> 1, wy = H - 4 - o.wallH;
  ell(c, cx + 2, H - 4, o.w / 2 + 5, 3, 'u');
  stone(L, x, wy, o.w, o.wallH, o.seed, { round: true }); shellDome(L, cx - 0.5, wy + 1, o.w / 2 + 3, o.dome, o.seed, o.hole && [cx + o.hole[0], wy - o.hole[1], o.hole[2]]);
  band(L, x - 3, wy, o.w + 6, 5); L.rect(x - 2, H - 7, o.w + 4, 4, 'A'); L.rect(x - 2, H - 7, o.w + 4, 1, 'V'); L.rect(cx + o.w * 0.24, H - 6, o.w * 0.24 + 2, 3, 'a');
  L.rect(cx - 2, wy - o.dome - 5, 4, 6, 'z'); L.rect(cx - 2, wy - o.dome - 5, 1, 6, 'y'); ball(L, cx - 0.5, wy - o.dome - 6, 2.4, 2.2, ['z', 'y', 'Y']);
  if (o.door) archDoor(L, cx + o.door[0], H - 5, o.door[1], o.door[2], o.door[3]);
  for (const [ox, oy, r, lit] of o.win) oculus(L, cx + ox, wy + oy, r, lit);
  stamp(c, L, '0'); icicles(c, x - 2, wy + 5, o.w + 2, o.seed); barnacles(c, o.barn.map(([a, b, s]) => [x + a, H + b, s])); for (const [a, h] of o.weed) weed(c, x + a, H - 5, h, a);
  return c.grid();
}
const house_a = shellHouse({ w: 70, wallH: 40, dome: 32, seed: 3, door: [-2, 7, 25, true], win: [[-23, 17, 5, true], [20, 17, 5, false]], barn: [[4, -15, 1], [10, -10], [58, -13, 1], [53, -9]], weed: [[64, 17], [61, 11], [2, 9]] });
const house_b = shellHouse({ w: 52, wallH: 50, dome: 25, seed: 8, hole: [9, 12, 8], door: [-9, 6, 21, false], win: [[-9, 15, 4, true], [12, 15, 4, false], [12, 34, 4, false]], barn: [[42, -14, 1], [39, -9]], weed: [[4, 14], [47, 12]] });

// ------------------------------------------------------------------ the drowned lighthouse tower
function tower(f) {
  const W = 72, H = 156, c = new Cv(W, H), L = new Cv(W, H), cx = 36; ell(c, 38, H - 5, 32, 3.4, 'u');
  for (const [x, y, w, h, s] of [[8, 104, 56, 46, 1], [13, 62, 46, 42, 2], [17, 36, 38, 27, 4]]) stone(L, x, y, w, h, s, { round: true });
  band(L, 5, 101, 62, 5); band(L, 10, 60, 52, 5); band(L, 14, 34, 44, 5); L.rect(5, 145, 62, 6, 'A'); L.rect(5, 145, 62, 1, 'V'); L.rect(52, 146, 15, 5, 'a');
  // broken lantern room: four posts, an ember asleep in the bowl, half a shell for a roof
  for (let y = 16; y < 34; y++) for (let x = 21; x < 51; x++) L.set(x, y, y < 20 ? '0' : 'u'); for (const x of [20, 29, 41, 49]) { L.rect(x, 14, 3, 20, 'N'); L.rect(x, 14, 1, 20, 'T'); L.rect(x + 2, 14, 1, 20, 'a'); }
  L.rect(29, 28, 14, 3, 'z'); L.rect(29, 28, 14, 1, 'y'); L.rect(33, 31, 6, 3, 'z'); L.rect(31, 26, 10, 2, 'E'); ell(L, 35.5, 24, 3.4 + (f & 1) * 0.5, 3.6, 'o'); ell(L, 35.5, 24 + (f & 1), 2, 2.4, 'Y'); L.rect(35, 24, 2, 2, f ? '6' : 'L');
  shellDome(L, 35.5, 15, 20, 13, 5, [47, 8, 6]);
  archDoor(L, 34, 148, 8, 28, false); oculus(L, 25, 82, 5, true); oculus(L, 45, 78, 4, false); oculus(L, 35, 49, 4, f < 1); oculus(L, 53, 122, 4, false);
  stamp(c, L, '0'); icicles(c, 15, 39, 42, 5); icicles(c, 11, 65, 50, 6); icicles(c, 6, 106, 60, 7); barnacles(c, [[12, 134, 1], [17, 139], [55, 136, 1], [59, 131], [20, 94], [50, 95, 1]]); weed(c, 11, 149, 22, 1); weed(c, 60, 149, 15, 2); weed(c, 57, 149, 26, 3); weed(c, 15, 101, 11, 2);
  return c.grid();
}
// ------------------------------------------------------------------ colonnade: four fluted columns, a lintel that broke in the middle
function colonnade() {
  const W = 148, H = 88, c = new Cv(W, H), L = new Cv(W, H), fl = ['T', 'V', 'N', 'V', 'N', 'A', 'N', 'A', 'a', 'a'];
  for (const [x, top] of [[8, 22], [44, 22], [86, 46], [122, 22]]) { ell(c, x + 9, H - 4, 13, 2.4, 'u');
    for (let i = 0; i < 12; i++) for (let y = top + (top > 30 ? Math.floor(rnd(i >> 1, 2, 4) * 7) : 0); y < H - 9; y++) L.set(x + i, y, (y - 3) % 13 === 0 ? 'a' : fl[Math.min(9, Math.floor(i * 10 / 12))]);
    L.rect(x - 3, H - 10, 18, 6, 'N'); L.rect(x - 3, H - 10, 18, 1, 'T'); L.rect(x - 3, H - 5, 18, 1, 'a'); L.rect(x + 10, H - 9, 5, 5, 'A'); if (top < 30) { L.rect(x - 3, 20, 18, 5, 'V'); L.rect(x - 3, 20, 18, 1, 'T'); L.rect(x - 1, 25, 14, 2, 'A'); L.rect(x + 10, 21, 5, 4, 'A'); } }
  const slab = (x0, x1, jag) => { for (let x = x0; x <= x1; x++) { const j = jag * (jag > 0 ? Math.max(0, x - x1 + 6) : Math.max(0, x0 + 6 - x)), n = Math.abs(j) + rnd(x, 1, 7) * 2; for (let y = 6 + (n > 4 ? 3 : 0); y < 20 - (n > 5 ? 4 : 0); y++) L.set(x, y, y === 6 ? 'T' : y < 9 ? 'V' : y === 9 ? 'a' : y === 19 ? 'a' : (x % 9 < 6 && y > 11 && y < 17) ? (y === 12 ? 'A' : 'N') : 'V'); } }; slab(3, 74, 1); slab(116, 143, -1);
  rime(L, (x, y) => rnd(x >> 1, y, 3) < 0.8); stamp(c, L, '0'); icicles(c, 6, 20, 66, 4, 0.5); icicles(c, 118, 20, 24, 5, 0.5); barnacles(c, [[10, 66, 1], [47, 70], [51, 64, 1], [90, 70, 1], [126, 68]]);
  const D = new Cv(W, H); ell(D, 107, H - 8, 6, 5, (x, y, nx, ny) => nx * nx + ny * ny < 0.4 ? 'A' : nx + ny < -0.4 ? 'T' : 'N'); D.rect(66, H - 8, 9, 5, 'N'); D.rect(66, H - 8, 9, 1, 'V'); stamp(c, D, '0'); return c.grid();
}
// ------------------------------------------------------------------ the great arch: ribs of something that died before the city was built
function greatArch(f) {
  const W = 168, H = 150, c = new Cv(W, H);
  const one = (p0, p1, p2, r0, r1, seed, ramp, out) => { const m = M(W, H); mbez(m, p0, p1, p2, t => r0 + (r1 - r0) * t, 420); const L = new Cv(W, H); shade(L, m, ramp);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (mget(m, x, y)) { let e = 0; while (e < 5 && mget(m, x - 1 - e, y) && mget(m, x, y - 1 - e)) e++; let g = 0; while (g < 5 && mget(m, x + 1 + g, y) && mget(m, x, y + 1 + g)) g++; let k = e <= 1 ? ramp[2] : g <= 1 ? ramp[0] : e < 4 ? ramp[1] : ramp[0]; if (rnd(x >> 2, y >> 3, seed) < 0.14) k = ramp[0]; if ((y + (x >> 1)) % 11 === 0 && g > 0) k = ramp[0]; L.set(x, y, k); }
    rime(L, (x, y) => rnd(x >> 1, y >> 1, seed) < (y < 60 ? 0.9 : 0.3)); stamp(c, L, out); };
  for (const x of [15, 152]) { ell(c, x, H - 5, 15, 3, 'u'); }
  one([20, 140], [18, 12], [82, 22], 4, 2.4, 7, ['1', '2', '3'], '0'); one([147, 140], [150, 12], [84, 22], 4, 2.4, 8, ['1', '2', '3'], '0');      // the pair behind
  one([13, 143], [-4, 2], [92, 11], 7, 3.2, 3, ['A', 'N', 'V'], '0'); one([154, 143], [172, 2], [74, 11], 7, 3.2, 5, ['A', 'N', 'V'], '0');
  const I = new Cv(W, H); for (const x of [2, 141]) { stone(I, x, 136, 25, 10, x, { course: 5, block: 9 }); I.rect(x, 135, 25, 1, 'F'); } stamp(c, I, '0');
  // iron binding at the crown and a caged ember on a short chain
  const B = new Cv(W, H); B.rect(76, 5, 15, 14, '2'); B.rect(76, 5, 15, 2, '3'); B.rect(78, 9, 11, 1, 'r'); B.rect(78, 14, 11, 1, 'R'); B.rect(88, 7, 3, 12, '1'); stamp(c, B, '0'); const s = [0, 1, 0, -1][f];
  for (let j = 0; j < 4; j++) { const X = 82 + Math.round(s * j / 4); c.put(P(j & 1 ? `.0.\n030\n020\n.0.` : `000\n3.2\n2.1\n000`), X, 19 + j * 4); } const G = new Cv(W, H); G.put(P(`...zyyz...\n..zyYYyz..\n.zoYYYYoz.\nzoYLLLLYoz\nzYLL66LLYz\nzYL6666LYz\nzYLL66LLYz\nzoYLLLLYoz\n.zoYYYYoz.\n..zyYYyz..\n...zyyz...`), 78 + s, 35); G.rect(82 + s, 37, 1, 8, 'z'); G.rect(85 + s, 37, 1, 8, 'z'); stamp(c, G, 'n');
  icicles(c, 40, 24, 30, 7, 0.35); icicles(c, 98, 24, 32, 9, 0.35); barnacles(c, [[8, 122, 1], [15, 115], [151, 120, 1], [147, 128], [11, 104]]); return c.grid();
}
// ------------------------------------------------------------------ the Rode, standing: links as tall as a warden, going up out of sight
function rodeTall(f) {
  const W = 72, H = 176, c = new Cv(W, H), cx = 36; ell(c, 38, H - 5, 33, 3.6, 'u');
  const B = new Cv(W, H); stone(B, 6, 142, 60, 28, 3, { course: 9, block: 17 }); B.rect(6, 141, 60, 2, 'F'); B.rect(8, 143, 50, 1, 'f'); B.rect(2, 158, 68, 13, 'A'); stone(B, 2, 158, 68, 13, 5, { course: 7, block: 17 }); B.rect(2, 158, 68, 1, 'V'); stamp(c, B, '0');
  const heat = y => Math.max(0, 1 - Math.abs(mod(y + f * 11, 44) - 22) / 12);
  const link = (cy, edge) => { const m = M(W, H); if (edge) { mell(m, cx, cy, 5.5, 23); } else { mell(m, cx, cy, 17, 23); mell(m, cx, cy, 8, 13.5, false); } const L = new Cv(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x]) { const nx = (x - cx) / (edge ? 5.5 : 17), ny = (y - cy) / 23, inn = !edge && Math.hypot((x - cx) / 12.5, (y - cy) / 18.3) < 1, l = inn ? nx * 0.8 + ny * 0.5 : -nx * 0.8 - ny * 0.6; let k = l > 0.5 ? '4' : l > 0.12 ? '3' : l > -0.35 ? '2' : '1'; const r = rnd(x >> 1, y >> 1, 4); if (r < 0.1) k = l > 0 ? 'R' : 'r'; const h = heat(y); if (inn && h > 0.35 && rnd(x, y, 5) < h) k = h > 0.8 ? 'Y' : h > 0.55 ? 'o' : 'E'; L.set(x, y, k); }
    rime(L, (x, y) => rnd(x >> 1, y, 8) < 0.7); stamp(c, L, '0'); };
  for (const cy of [126, 60, -6]) link(cy, false); for (const cy of [93, 27]) link(cy, true); link(152, true); const S = new Cv(W, H); stone(S, 22, 146, 28, 12, 9, { course: 6, block: 9 }); S.rect(22, 146, 28, 1, 'F'); stamp(c, S, '0');
  for (let i = 0; i < 6; i++) { const y = mod(160 - i * 30 - f * 9, 176), x = 36 + Math.round(Math.sin(i * 2.4 + f) * 22); c.set(x, y, i & 1 ? 'Y' : 'o'); } barnacles(c, [[8, 150, 1], [58, 149, 1], [14, 162], [54, 163, 1]]); icicles(c, 8, 171, 1, 1); return c.grid();
}
// ------------------------------------------------------------------ the First Bell, a hill of bronze under ice, sunk to the shoulder in the terrace
function greatBell(f) {
  const W = 152, H = 128, c = new Cv(W, H), L = new Cv(W, H), cx = 75.5, by = H - 10; ell(c, 76, H - 8, 74, 7, 'u');
  const hw = y => { const t = (y - 22) / (by - 22); return 29 + 15 * Math.sin(Math.min(1, t * 2.4) * 1.57) + (t > 0.55 ? ((t - 0.55) / 0.45) ** 1.7 * 23 : 0); }, core = f ? 18 : 15.5;
  for (let y = 18; y <= by; y++) { const w = y < 28 ? hw(28) * Math.sqrt(Math.max(0, 1 - ((28 - y) / 10.5) ** 2)) : hw(y), cur = Math.round(4 * 1);
    for (let x = 0; x < W; x++) { const nx = (x - cx) / w; if (Math.abs(nx) > 1) continue; const sag = Math.sqrt(1 - nx * nx) * 5, Y = Math.round(y - sag);
      let k = nx < -0.88 ? 2 : nx < -0.62 ? 3 : nx < -0.4 ? 4 : nx < 0.1 ? 3 : nx < 0.5 ? 2 : nx < 0.8 ? 1 : 0; if ([34, 36, 84, 86, 98].includes(Y)) k = Math.max(0, k - 2); if ([35, 85].includes(Y)) k = Math.min(4, k + 1); if (Y > 39 && Y < 47 && mod(Math.round(Math.asin(nx) * 24), 9) < 4 && mod(Y, 7) !== 0) k = Math.max(0, k - 1);
      let q = ['n', 'z', 'y', 'Y', 'L'][k]; const dx = (x - cx) / 1.05, dy = (y - 66) / 1.05, d = Math.hypot(dx, dy) + (rnd(x >> 1, y >> 1, 6) - 0.5) * 3;
      // frost sheet with a melted window over the breathing core
      const m = 29 + Math.sin(Math.atan2(dy, dx) * 5) * 3; if (d < core * 0.42) q = '6'; else if (d < core * 0.72) q = 'L'; else if (d < core) q = 'Y'; else if (d < core + 3) q = 'o'; else if (d < core + 6 && rnd(x, y, 7) < 0.55) q = 'o';
      else if (d > m && y < by - 4 - rnd(x >> 1, 1, 8) * 9) { const s = rnd(x >> 2, y >> 1, 9); q = d < m + 2 ? 'B' : k >= 4 ? 'F' : k === 3 ? (s < 0.3 ? 'F' : 'f') : k === 2 ? (s < 0.2 ? 'f' : 'B') : k === 1 ? 'b' : 'U'; if ([34, 84, 98].includes(Y)) q = 'b'; if (rnd(x, y, 10) < 0.012) q = '6'; }
      L.set(x, y, q); } }
  for (let i = 0; i < 7; i++) { const a = -1.05 + i * 0.35, x = Math.round(cx + Math.sin(a) * hw(94) * 0.98), y = Math.round(91 + Math.cos(a) * 5); ball(L, x, y, 2.6, 2.6, ['z', 'Y', 'L'], '6'); }   // seven studs, one a bell
  // crown staple
  const K = M(W, H); mell(K, 75.5, 13, 17, 11.5); mell(K, 75.5, 14, 9, 6.5, false); mrect(K, 72, 3, 8, 16); const Kc = new Cv(W, H); shade(Kc, K, ['z', 'y', 'Y']); for (let y = 0; y < 24; y++) for (let x = 0; x < W; x++) if (Kc.get(x, y) === 'y' && rnd(x >> 1, y >> 1, 3) < 0.4) Kc.set(x, y, 'B'); rime(Kc, () => true); stamp(L, Kc, 'n');
  stamp(c, L, '0'); icicles(c, 34, 29, 84, 4, 0.18);
  // the paving it broke when it settled, and ice climbing the lip
  const R = new Cv(W, H); for (let i = 0; i < 17; i++) { const a = Math.PI * (0.04 + i / 16 * 0.92), x = 76 - Math.cos(a) * 70, y = H - 12 + Math.sin(a) * 6, w = 7 + Math.floor(rnd(i, 1, 2) * 6), h = 4 + Math.floor(rnd(i, 2, 2) * 5); R.rect(x - w / 2, y - h + 2, w, h, i & 1 ? 'A' : 'N'); R.rect(x - w / 2, y - h + 2, w, 1, 'F'); R.rect(x + w / 2 - 2, y - h + 3, 2, h - 1, 'a'); } stamp(c, R, '0');
  for (let x = 48; x < 105; x++) if (rnd(x, f, 3) < 0.6) c.set(x, H - 3 - (x & 1), rnd(x, 1, 4) < 0.4 ? 'Y' : 'o'); return c.grid();
}

// ------------------------------------------------------------------ small dressing
function twinLamp(f) {                                                      // a drowned street lamp whose two shell globes still hold an ember
  const c = new Cv(32, 62), L = new Cv(32, 62); ell(c, 17, 58, 9, 2, 'u'); L.rect(14, 10, 4, 46, '2'); L.rect(14, 10, 1, 46, '4'); L.rect(17, 10, 1, 46, '1'); for (const y of [24, 40]) { L.rect(13, y, 6, 2, 'r'); L.rect(13, y, 3, 1, 'R'); } L.rect(11, 52, 10, 6, '2'); L.rect(11, 52, 10, 1, '4'); L.rect(18, 53, 3, 5, '1');
  L.rect(5, 12, 22, 2, '3'); L.rect(5, 12, 22, 1, 'F'); L.rect(13, 6, 6, 5, '3'); L.rect(13, 5, 6, 1, 'F'); L.rect(15, 2, 2, 3, '3'); stamp(c, L, '0'); const G = new Cv(32, 62), g = f ? ['.zyyyz.', 'zoYYYoz', 'zYL6LYz', 'zYL6LYz', 'zYLLLYz', '.zoYoz.', '..zzz..'] : ['.zyyyz.', 'zoYYYoz', 'zYLLLYz', 'zYL6LYz', 'zYL6LYz', '.zoYoz.', '..zzz..']; G.put(g, 2, 16); G.put(g, 23, 16); stamp(c, G, 'n'); c.rect(5, 14, 1, 2, '3'); c.rect(26, 14, 1, 2, '3'); c.set(8, 23, 'f'); icicles(c, 10, 14, 12, 3, 0.4); return c.grid();
}
function brazier(f) {                                                       // a great clam of coals
  const c = new Cv(34, 32), L = new Cv(34, 32); ell(c, 17, 28, 13, 2, 'u'); L.rect(14, 22, 6, 5, 'A'); L.rect(14, 22, 2, 5, 'N'); L.rect(10, 26, 14, 3, 'N'); L.rect(10, 26, 14, 1, 'V'); for (let y = 14; y < 23; y++) { const h = 14 * Math.sqrt(1 - ((y - 14) / 9.5) ** 2); for (let x = Math.ceil(17 - h); x < 17 + h; x++) { const u = (x - 17) / 14; L.set(x, y, mod(Math.round((x - 17) * (1 + (y - 14) * 0.09)), 5) === 0 ? 'A' : u < -0.3 ? 'T' : u < 0.35 ? 'V' : 'N'); } } for (let x = 3; x < 31; x++) L.set(x, 13 + (x % 5 === 2 ? 1 : 0), x < 20 ? 'F' : 'V'); stamp(c, L, '0');
  for (let x = 6; x < 28; x++) { const t = 1 - Math.abs(x - 16.5) / 12, h = Math.round(t * (6 + rnd(x >> 1, f, 3) * 7)); for (let j = 0; j < h; j++) c.set(x, 13 - j, j < h * 0.35 ? (t > 0.5 ? '6' : 'L') : j < h * 0.65 ? 'Y' : j < h * 0.85 ? 'o' : 'E'); c.set(x, 13, (x + f) % 3 ? 'o' : 'E'); } return c.grid();
}
function tender() {                                                         // statue: one of the first tenders, head bowed, a stone lamp held out
  const c = new Cv(34, 60), L = new Cv(34, 60); ell(c, 17, 56, 14, 2.4, 'u'); stone(L, 5, 46, 24, 10, 3, { course: 5, block: 9 }); L.rect(4, 45, 26, 2, 'V'); L.rect(4, 45, 26, 1, 'F');
  for (let y = 18; y < 45; y++) { const t = (y - 18) / 27, a = 14 - t * 5, b = 20 + t * 5; for (let x = Math.round(a); x <= b; x++) { const u = (x - a) / (b - a), fold = mod(x + (y >> 3), 5) === 0; L.set(x, y, fold && t > 0.2 ? 'a' : u < 0.2 ? 'T' : u < 0.5 ? 'V' : u < 0.8 ? 'N' : 'A'); } } ball(L, 16, 13, 5, 5.5, ['A', 'N', 'V']); for (let y = 6; y < 19; y++) for (let x = 11; x < 23; x++) if (Math.hypot((x - 17) / 6, (y - 12) / 6.8) < 1 && (x > 16 || y < 9)) L.set(x, y, x > 19 ? 'a' : y < 8 ? 'V' : 'A'); L.rect(12, 14, 4, 1, 'a');
  L.rect(6, 25, 9, 3, 'V'); L.rect(6, 28, 9, 1, 'A'); L.rect(3, 26, 6, 9, 'N'); L.rect(3, 26, 6, 1, 'T'); L.rect(4, 28, 4, 5, '0'); L.rect(5, 30, 2, 2, 'o'); L.set(5, 30, 'Y'); stamp(c, L, '0'); for (const [x, y] of [[13, 7], [14, 7], [15, 6], [16, 6], [17, 6], [18, 6], [12, 19], [13, 18], [22, 20], [4, 26], [5, 26]]) c.set(x, y, 'F'); icicles(c, 3, 35, 5, 2, 0.8); barnacles(c, [[22, 48], [8, 40]]); return c.grid();
}
const urns = () => { const c = new Cv(36, 28), one = (x, y, w, h, r) => { const L = new Cv(36, 28); for (let j = 0; j < h; j++) { const t = j / h, q = w / 2 * (0.52 + 0.5 * Math.sin(Math.min(1, t * 1.15 + 0.12) * 3)); for (let i = Math.ceil(x - q); i < x + q; i++) { const u = (i - x) / q; L.set(i, y + j, (j % 7 === 4 ? u < 0 : false) ? r[3] : u < -0.45 ? r[2] : u < 0.3 ? r[1] : r[0]); } } L.rect(x - w * 0.28, y - 3, w * 0.56, 3, r[1]); L.rect(x - w * 0.36, y - 4, w * 0.72, 2, r[2]); rime(L, (a, b) => rnd(a, b, 3) < 0.7); stamp(c, L, '0'); }; ell(c, 18, 25, 16, 2, 'u'); one(10, 9, 13, 16, ['r', 'R', 'd', 'T']); one(25, 11, 11, 14, ['c', 'H', 'J', '5']); const L = new Cv(36, 28); ell(L, 18, 22, 6, 3.4, (x, y, nx, ny) => nx > 0.55 ? '0' : ny < -0.3 ? 'V' : 'A'); stamp(c, L, '0'); return c.grid(); };
const coral = (R, s) => { const c = new Cv(34, 34), m = M(34, 34); ell(c, 17, 31, 12, 2, 'u'); const br = (x, y, a, n, r) => { const X = x + Math.cos(a) * n, Y = y + Math.sin(a) * n; mbez(m, [x, y], [(x + X) / 2 + 1, (y + Y) / 2], [X, Y], r, 30); if (n > 4) { br(X, Y, a - 0.5 - rnd(n, 1, s) * 0.3, n * 0.68, r * 0.8); br(X, Y, a + 0.45 + rnd(n, 2, s) * 0.3, n * 0.66, r * 0.8); } }; br(17, 30, -1.75, 10, 1.9); br(16, 30, -2.4, 8, 1.6); br(18, 30, -0.85, 8, 1.6); const L = new Cv(34, 34); shade(L, m, R); for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) if (m[y][x] && !mget(m, x, y - 1) && rnd(x, y, s) < 0.5) L.set(x, y, R[3]); stamp(c, L, R[4]); return c.grid(); };
function anemone(f) { const c = new Cv(26, 24), L = new Cv(26, 24); ell(c, 13, 21, 9, 1.8, 'u'); ball(L, 13, 17, 6, 4.5, ['i', 'I', 'j']); for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.32 + Math.sin(f * 1.57 + i) * 0.1, n = 8 + (i % 2) * 2.4; for (let j = 0; j < n; j++) { const x = 13 + Math.cos(a) * j * 1.02, y = 14 + Math.sin(a) * j * 0.92; L.set(x, y, j > n - 2 ? 'F' : j > n - 4 ? 'f' : j > 2 ? 'B' : 'b'); } } stamp(c, L, 'h'); c.set(12, 16, '6'); return c.grid(); }
const shells = () => { const c = new Cv(38, 24); ell(c, 19, 21, 17, 2.2, 'u'); const one = (x, y, r, R) => { const L = new Cv(38, 24); for (let j = -r; j <= 1; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j * 1.15) <= r) { const a = Math.atan2(-j + 1, i), u = mod(a * 3.2, 1); L.set(x + i, y + j, Math.hypot(i, j * 1.15) > r - 1 ? R[2] : u < 0.3 ? R[0] : R[1]); } L.rect(x - 1, y + 1, 3, 1, R[0]); stamp(c, L, '0'); }; one(20, 10, 6, ['N', 'V', 'F']); one(10, 14, 7, ['A', 'V', 'T']); one(28, 14, 7, ['D', '5', 'F']); one(5, 20, 5, ['D', '5', 'F']); one(19, 19, 7, ['s', 'S', '6']); one(32, 20, 5, ['A', 'V', 'T']); return c.grid(); };
const rubble = () => { const c = new Cv(44, 28); ell(c, 22, 24, 20, 2.6, 'u'); const D = (x, y, w, h, s) => { const L = new Cv(44, 28); stone(L, x, y, w, h, s, { course: h, block: 30 }); rime(L, (a, b) => rnd(a >> 1, b, s) < 0.8); stamp(c, L, '0'); }; D(16, 6, 12, 9, 1); D(4, 13, 15, 11, 2); D(25, 14, 15, 10, 3); const L = new Cv(44, 28); ell(L, 21, 20, 6, 5, (x, y, nx, ny) => { const d = Math.hypot(nx, ny); return d < 0.45 ? 'A' : d < 0.7 ? 'a' : nx + ny < 0 ? 'T' : 'N'; }); stamp(c, L, '0'); barnacles(c, [[8, 17, 1], [31, 18]]); return c.grid(); };
function kelp(f) { const c = new Cv(26, 52); ell(c, 13, 49, 8, 1.8, 'u'); const L = new Cv(26, 52); for (const [x, h, s] of [[8, 34, 0], [13, 46, 1.4], [18, 38, 3]]) for (let j = 0; j < h; j++) { const X = Math.round(x + Math.sin(j * 0.13 + s + f * 1.57) * (0.6 + j * 0.06)); L.set(X, 49 - j, 'c'); L.set(X + 1, 49 - j, 'k'); if (j % 6 < 4 && j > 4 && j < h - 3) { const d = (j / 6 | 0) & 1 ? 1 : -1; L.rect(d > 0 ? X + 2 : X - 3, 49 - j, 3 - (j % 6 === 3 ? 1 : 0), 1, j % 6 === 0 ? 'H' : 'c'); } } stamp(c, L, 'u'); return c.grid(); }

// ------------------------------------------------------------------ far below: pieces that stand in the black water under the terraces (deep blues only)
const deep = (g, map = { T: 'U', V: 'U', N: 'U', A: 'u', a: 'u', 4: 'b', 3: 'U', 2: 'U', 1: 'u', H: 'U', F: 'b', f: 'U', B: 'U', b: 'U', U: 'u', c: 'u', y: 'U', Y: 'o', L: 'o', 6: 'Y', o: 'r', z: 'u', r: 'u', R: 'U', n: 'u', J: 'U', E: 'r' }) => g.map((r, y) => [...r].map((k, x) => { const q = g.length - y; if (q < 30 && k !== '.' && ((x + y) & 1) && rnd(x, y, 5) > q / 30) return '.'; if (q < 12 && rnd(x >> 1, y, 6) > q / 12) return '.'; return map[k] || k; }).join(''));
function sunkenRibs() { const W = 190, H = 96, c = new Cv(W, H); for (let i = 0; i < 6; i++) { const m = M(W, H), x = 12 + i * 31, h = 14 + Math.abs(i - 2.6) * 11; mbez(m, [x, 95], [x - 8, h], [x + 34, h + 5], t => 4.6 - t * 3, 200); const L = new Cv(W, H); shade(L, m, ['0', 'u', 'U']); rime(L, (a, b) => rnd(a >> 1, b >> 1, i) < 0.7, ['b', 'U']); stamp(c, L, '0'); } return deep(c.grid(), {}); }
function sunkenChain() { const W = 64, H = 150, c = new Cv(W, H); for (let i = 0; i < 8; i++) { const cy = 6 + i * 20, cx = 14 + i * 5, m = M(W, H); if (i & 1) mell(m, cx, cy, 3.4, 14); else { mell(m, cx, cy, 9.5, 14); mell(m, cx, cy, 4.4, 8.4, false); } const L = new Cv(W, H); shade(L, m, ['0', 'u', 'U']); rime(L, (x, y) => rnd(x, y, 3) < 0.6, ['b', 'U']); stamp(c, L, '0'); } return deep(c.grid(), {}); }

// ------------------------------------------------------------------ flat floor art, cut into strips
const strips = (name, g, solid) => { const o = {}, n = Math.ceil(g.length / 8); for (let i = 0; i < n; i++) { const s = g.slice(i * 8, i * 8 + 8); while (s.length < 8) s.push('.'.repeat(g[0].length)); o[`${name}_${i}`] = prop(g[0].length, 8, g[0].length >> 1, -2, null, { idle: still(s) }); } return o; };
/** the great chain on the floor: each link longer than Kes is tall. dir 0 = left-right (64x24), 1 = up-down (24x64) */
function floorChain(dir) {
  const n = 64, w = 24, c = dir ? new Cv(w, n) : new Cv(n, w), S = (a, b, k) => dir ? c.set(b, a, k) : c.set(a, b, k), G = (a, b) => dir ? c.get(b, a) : c.get(a, b), lx = dir ? -0.5 : -0.8, la = dir ? -0.8 : -0.5;
  const flat = [], bar = []; for (let a = 0; a < n; a++) for (let b = 0; b < w; b++) { const A = mod(a + 0, 64) - 19.5, B = b - 10.5, q = Math.max(0, Math.abs(A) - 9), d = Math.hypot(q, B); if (d < 9.6 && d > 4.6 && Math.abs(A) < 19) flat.push([a, b, (Math.sign(A) * q * la + B * lx) / 9.6 * (d < 7 ? -1 : 1)]); const A2 = Math.min(Math.abs(a - 51.5), Math.abs(a + 12.5)); if (A2 < 19.5 && Math.abs(B) < 3.4 - (A2 > 17 ? 1 : 0)) bar.push([a, b, B * lx / 3.4 + 0.1]); }
  for (const [a, b] of [...flat, ...bar]) { S(a + (dir ? 2 : 1), b + 2, 'u'); S(a + 1, b + 1, 'u'); }
  const paint = (list, e) => { const has = new Set(list.map(([a, b]) => a + ',' + b)); for (const [a, b, l] of list) { let k = l > 0.5 ? '4' : l > 0.12 ? '3' : l > -0.4 ? '2' : '1'; const r = rnd(a >> 1, b >> 1, 6 + e); if (r < 0.1) k = l > 0.1 ? 'R' : 'r'; if (r > 0.9 && l > 0.1) k = 'f'; if (!has.has((a + 1) + ',' + b) && a < n - 1 || !has.has((a - 1) + ',' + b) && a > 0 || !has.has(a + ',' + (b - 1)) || !has.has(a + ',' + (b + 1))) k = '0'; S(a, b, k); } };
  paint(flat, 0); paint(bar, 1); return c.grid();
}
/** bronze tide dial let into the paving: seven bell marks round a hearth ring */
function dial(rx, ry, core) {
  const W = rx * 2 + 4, H = ry * 2 + 4, c = new Cv(W, H), cx = W / 2 - 0.5, cy = H / 2 - 0.5;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const nx = (x - cx) / rx, ny = (y - cy) / ry, d = Math.hypot(nx, ny), a = Math.atan2(ny, nx); if (d > 1) continue; const w = 1.6 / rx, on = v => Math.abs(d - v) < w, wear = rnd(x >> 1, y >> 1, 12);
    let k = null; if (on(0.98) || on(0.88)) k = 'y'; else if (d > 0.88 && mod(a * 28 / 6.2832, 1) < 0.2) k = 'z'; else if (on(0.56) || on(0.5)) k = 'y'; else if (d < 0.5 && core && on(0.2)) k = 'Y'; else if (d > 0.56 && d < 0.88) { const s = mod(a * 7 / 6.2832 + 0.25, 1), t = (d - 0.56) / 0.32, h = Math.abs(s - 0.5) * 6.2832 / 7 * d * rx; if (h < 7 * (1 - t) && t > 0.05) k = h > 7 * (1 - t) - 1.8 || t < 0.14 ? 'y' : 'U'; }
    else if (d < 0.5 && d > 0.2 && mod(a * 14 / 6.2832, 1) < 0.09 / d * 0.5) k = 'z';
    if (!k) continue; if (k === 'y' && (nx * 0.6 + ny * 0.8 > -0.35 || wear > 0.7)) k = 'z'; if (k === 'Y') k = 'y'; if (wear < 0.13) k = 'z'; else if (wear > 0.94) k = 'b'; c.set(x, y, k); if (k !== 'U' && c.get(x, y - 1) === '.' && y) c.set(x, y - 1, 'u'); }
  return c.grid();
}
const DIAL_L = dial(80, 56, true), DIAL_S = dial(44, 28, true);
export const FLAT = { chainH: 3, chainV: 8, dialL: Math.ceil(DIAL_L.length / 8), dialS: Math.ceil(DIAL_S.length / 8) };

export const SET = {
  c6_house_a: rec(house_a, [-36, -18, 72, 18], 4), c6_house_b: rec(house_b, [-27, -18, 54, 18], 4), c6_tower: mov([0, 1].map(tower), 520, [-31, -18, 62, 18], 5),
  c6_colonnade: rec(colonnade(), [-70, -7, 140, 7], 4), c6_great_arch: mov([0, 1, 2, 3].map(greatArch), 420, null, 4), c6_rode: mov([0, 1, 2, 3].map(rodeTall), 260, [-34, -20, 68, 20], 5),
  c6_great_bell: mov([0, 1].map(greatBell), 700, [-68, -26, 136, 26], 6),
  c6_twin_lamp: mov([0, 1].map(twinLamp), 280, [-5, -5, 10, 5]), c6_brazier: mov([0, 1, 2].map(brazier), 130, [-8, -5, 16, 5]), c6_tender: rec(tender(), [-12, -9, 24, 9]),
  c6_urns: rec(urns(), [-14, -6, 28, 6]), c6_coral_blue: rec(coral(['U', 'b', 'B', 'f', 'u'], 3), [-7, -5, 14, 5]), c6_coral_rose: rec(coral(['m', 'Q', 'P', 'p', 'h'], 5), [-7, -5, 14, 5]), c6_anemone: mov([0, 1, 2, 3].map(anemone), 260, [-6, -5, 12, 5]),
  c6_shells: rec(shells(), [-16, -8, 32, 8]), c6_rubble: rec(rubble(), [-19, -9, 38, 9]), c6_kelp: mov([0, 1, 2, 3].map(kelp), 340, [-5, -4, 10, 4]),
  // stand in the open water below the terraces ("float" tells tools/walktest.mjs they are meant to)
  c6_float_ribs: rec(sunkenRibs(), null, 2), c6_float_chain: rec(sunkenChain(), null, 2), c6_float_house: rec(deep(house_b), null, 2), c6_float_tower: rec(deep(tower(0)), null, 2),
  ...strips('c6_fl_chain_h', floorChain(0)), ...strips('c6_fl_chain_v', floorChain(1)), ...strips('c6_fl_dial_l', DIAL_L), ...strips('c6_fl_dial_s', DIAL_S),
};
