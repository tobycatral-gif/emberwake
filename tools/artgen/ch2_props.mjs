// Chapter 2 props (The Glasshouse Reef). Outlines: v (plants), 1 (iron), n (wood, terracotta), z (bronze), u (glass). Contact shadow: g.
import { Cv, P, PW, ell, ball, stamp, anim, still, rnd, mod, prop, put, seg, limb, bevel, rime, star, L } from './c23lib.mjs';
const SH = 'g';

// lemon: 3x3 with a lit corner
const lemon = (c, x, y) => put(c, [[x, y, 'LY'], [x - 1, y + 1, 'YYY'], [x, y + 2, 'yy']]);
// terracotta pot on layer T: rim at row y, w wide at the rim, h tall
function pot(T, cx, y, w, h) {
  for (let j = 0; j < h; j++) { const t = j / (h - 1), hw = j < 2 ? w / 2 : w / 2 - 1 - t * 1.6;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw - 0.01); x++) { const u = (x - cx) / hw;
      T.set(x, y + j, j === 0 ? (u < 0.3 ? 'o' : 'R') : j === 1 ? (u < -0.2 ? 'R' : 'r') : u < -0.55 ? 'o' : u < 0.3 ? 'R' : 'r'); } }
}

// ------------------------------------------------------------------ c2_lemon_tree 32x48: potted lemon tree, rimed crown
function lemonTree() {
  const c = L(32, 48), T = L(32, 48), C = L(32, 48), K = L(32, 48);
  ell(c, 15.5, 45.5, 9, 1.7, SH);
  pot(T, 16, 35, 13, 11); stamp(c, T, 'n');
  put(c, [[12, 37, 'F'], [18, 36, 'f']]);
  K.rect(15, 24, 2, 12, 'W'); K.rect(15, 24, 1, 12, 'M'); put(K, [[13, 27, 'W'], [14, 26, 'W'], [17, 28, 'w'], [18, 27, 'w'], [19, 26, 'w']]);
  stamp(c, K, 'n');
  c.rect(12, 35, 8, 1, 'w');                                       // soil in the pot
  // crown: a clump of leaf balls
  const B = [[16, 15, 9.5, 9], [8, 17, 6.5, 6], [24, 16, 6.5, 6.5], [11, 9, 6, 5.5], [21, 8, 6, 5.5], [16, 21, 8, 5]];
  for (let y = 0; y < 30; y++) for (let x = 0; x < 32; x++) { let best = null;
    for (const [bx, by, rx, ry] of B) { const nx = (x - bx) / rx, ny = (y - by) / ry, d = nx * nx + ny * ny; if (d <= 1 && (!best || d < best.d)) best = { d, nx, ny }; }
    if (!best) continue;
    const gx = (x - 16) / 14, gy = (y - 14) / 13, lit = best.nx * 0.35 + best.ny * 0.45 + gx * 0.45 + gy * 0.6;
    let col = lit > 0.5 ? 'g' : lit < -0.42 ? 'G' : 'K';
    const lf = mod(x * 3 + y * 5, 7);
    if (lf === 0 && col === 'K') col = 'G'; else if (lf === 3 && col === 'K') col = 'g'; else if (lf === 1 && col === 'G') col = 'l'; else if (lf === 4 && col === 'g' && lit > 0.75) col = 'v';
    C.set(x, y, col); }
  rime(C, 0.75, 4);
  stamp(c, C, 'v');
  for (const [x, y] of [[9, 14], [14, 9], [21, 13], [17, 19], [25, 18], [10, 20], [22, 6]]) lemon(c, x, y);
  put(c, [[6, 12, 'F'], [26, 11, 'F'], [15, 3, 'F6F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_kelp 16x32: a stand of kelp growing out of the floor
function kelp(f) {
  const c = L(16, 32), R = L(16, 32);
  ell(c, 7.5, 29.5, 5, 1.5, SH);
  const rib = (x0, top, ph, wide, cols) => { for (let y = 29; y >= top; y--) { const t = (29 - y) / (29 - top), x = x0 + Math.round(Math.sin(t * 5 + ph + f * 1.1) * (0.6 + t * 1.9)), w = t > 0.85 ? 1 : wide;
      for (let i = 0; i < w; i++) R.set(x + i, y, i === 0 ? cols[0] : cols[1]);
      if (mod(y + Math.round(ph * 3), 6) === 0 && t > 0.15 && t < 0.9) { R.set(x - 1, y, cols[2]); R.set(x - 1, y - 1, cols[2]); R.set(x - 2, y - 1, cols[2]); }
      if (mod(y + Math.round(ph * 3), 6) === 3 && t > 0.15 && t < 0.9) { R.set(x + w, y, cols[1]); R.set(x + w, y - 1, cols[1]); R.set(x + w + 1, y - 1, cols[1]); } } };
  rib(4, 8, 0.4, 2, ['K', 'g', 'G']);
  rib(11, 12, 2.2, 2, ['O', 'g', 'K']);
  rib(7, 2, 1.2, 3, ['G', 'K', 'l']);
  rime(R, 1, 2);
  stamp(c, R, 'v');
  // air bladders
  for (const [x, y] of [[5 + (f ? 1 : 0), 14], [10 - (f ? 1 : 0), 9], [12, 20]]) put(c, [[x, y, 'lO'], [x, y + 1, 'OO']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_planter 32x20: iron trough of ferns
function planter() {
  const c = L(32, 20), T = L(32, 20), F = L(32, 20);
  c.rect(2, 18, 28, 1, SH); c.rect(4, 19, 24, 1, SH);
  T.rect(2, 9, 28, 8, '2'); T.rect(2, 9, 28, 1, '4'); T.rect(2, 10, 28, 1, '3'); T.rect(2, 15, 28, 2, '1');
  for (const x of [5, 12, 19, 26]) { T.set(x, 12, '4'); T.set(x, 13, '3'); }                       // rivets
  T.rect(3, 17, 3, 2, '2'); T.rect(26, 17, 3, 2, '2');
  stamp(c, T, '1');
  c.rect(3, 9, 26, 1, 'w');
  // ferns
  const fr = (x, h, lean, cols) => { for (let i = 0; i < h; i++) { const xx = x + Math.round(lean * (i / h) ** 2 * 4), yy = 9 - i; F.set(xx, yy, cols[0]);
      if (i > 1 && i % 2 === 0) { F.set(xx - 1, yy, cols[1]); F.set(xx + 1, yy, cols[1]); if (i < h - 3) { F.set(xx - 2, yy + 1, cols[1]); F.set(xx + 2, yy + 1, cols[2]); } } } };
  fr(6, 8, -0.6, ['K', 'G', 'g']); fr(11, 6, 0.4, ['g', 'K', 'g']); fr(16, 9, -0.2, ['K', 'G', 'K']); fr(21, 6, 0.5, ['K', 'G', 'g']); fr(26, 8, 0.6, ['g', 'K', 'g']);
  rime(F, 0.5, 6);
  stamp(c, F, 'v');
  put(c, [[13, 5, 'Y'], [23, 4, 'Y'], [13, 4, 'L'], [3, 8, 'F'], [28, 8, 'F']]);
  put(c, [[9, 17, 'f'], [9, 18, 'F'], [22, 17, 'F']]);                                                  // icicles under the trough
  return c.grid();
}

// ------------------------------------------------------------------ c2_pot 16x18: terracotta pot with a frosted sapling
function smallPot() {
  const c = L(16, 18), T = L(16, 18), S = L(16, 18);
  ell(c, 7.5, 16.2, 5.5, 1.3, SH);
  pot(T, 8, 8, 10, 8); stamp(c, T, 'n');
  c.rect(5, 8, 6, 1, 'w');
  put(S, [[7, 7, 'g'], [7, 6, 'K'], [7, 5, 'g'], [8, 4, 'K'], [5, 4, 'KG'], [4, 3, 'GG'], [9, 3, 'KG'], [10, 2, 'GG'], [7, 3, 'G'], [7, 2, 'GK'], [6, 1, 'G'], [9, 5, 'K'], [10, 5, 'K']]);
  rime(S, 0.8, 3);
  stamp(c, S, 'v');
  put(c, [[4, 10, 'F'], [8, 1, 'Y']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_can 16x16: copper watering can, spout iced over
function can() {
  const c = L(16, 16), T = L(16, 16);
  ell(c, 7.5, 14.3, 6, 1.2, SH);
  T.rect(4, 6, 7, 8, 'R'); T.rect(4, 6, 2, 8, 'o'); T.rect(9, 6, 2, 8, 'r'); T.rect(4, 6, 7, 1, 'o'); T.rect(4, 9, 7, 1, 'y');
  seg(T, 11, 11, 14, 6, 1, 'R'); T.set(14, 5, 'o'); T.set(15, 5, 'o');                                   // spout
  put(T, [[1, 7, 'RR'], [1, 8, 'R'], [1, 9, 'R'], [1, 10, 'r'], [2, 11, 'rr']]);                         // handle
  put(T, [[6, 4, 'ooo'], [5, 5, 'o'], [9, 5, 'r']]);                                                     // top hoop
  stamp(c, T, 'n');
  put(c, [[14, 6, 'F'], [15, 6, 'F'], [15, 7, 'f'], [15, 8, 'f'], [4, 5, 'F'], [5, 4, 'F'], [6, 3, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_lemons 16x12: windfall lemons (walk-through decor)
function lemons() {
  const c = L(16, 12), T = L(16, 12);
  put(c, [[2, 9, 'ggg'], [8, 10, 'ggg'], [11, 7, 'gg']]);
  put(T, [[2, 6, 'LY'], [1, 7, 'YYYy'], [2, 8, 'Yy'], [8, 7, 'LY'], [7, 8, 'YYYy'], [8, 9, 'yy'], [11, 4, 'LY'], [11, 5, 'Yy']]);
  stamp(c, T, 'z');
  const Lf = L(16, 12); put(Lf, [[5, 4, 'GK'], [6, 5, 'Kg'], [12, 9, 'GK'], [13, 10, 'g']]); stamp(c, Lf, 'v');
  put(c, [[3, 5, 'F'], [12, 3, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_trellis 48x36: iron trellis with a lemon vine. A wall you fight around.
function trellis() {
  const c = L(48, 36), I = L(48, 36), V = L(48, 36);
  for (let x = 4; x < 44; x++) c.set(x, 34, SH); c.rect(0, 34, 5, 2, SH); c.rect(43, 34, 5, 2, SH);
  // lattice
  for (let x = 4; x <= 43; x++) for (let y = 7; y <= 30; y++) { const a = mod(x + y, 8), b = mod(x - y, 8); if (a === 0 || b === 0) I.set(x, y, a === 0 ? '3' : '2'); }
  I.rect(3, 5, 42, 2, '3'); I.rect(3, 5, 42, 1, '4'); I.rect(3, 30, 42, 2, '2');
  for (const px of [1, 44]) { I.rect(px, 3, 3, 31, '2'); I.rect(px, 3, 1, 31, '3'); I.rect(px, 1, 3, 2, '4'); I.set(px + 1, 0, '4'); }
  stamp(c, I, '1');
  // vine
  const vine = (x0, y0, x1, y1, ph) => { const n = 40; for (let i = 0; i <= n; i++) { const t = i / n, x = Math.round(x0 + (x1 - x0) * t + Math.sin(t * 9 + ph) * 2), y = Math.round(y0 + (y1 - y0) * t);
      V.set(x, y, 'g'); if (i % 4 === 1) { V.set(x + 1, y, 'K'); V.set(x + 2, y - 1, 'G'); V.set(x + 1, y - 1, 'K'); } if (i % 4 === 3) { V.set(x - 1, y, 'K'); V.set(x - 2, y - 1, 'G'); V.set(x - 1, y - 1, 'G'); } } };
  vine(8, 33, 15, 6, 0); vine(22, 33, 27, 9, 2); vine(39, 33, 33, 6, 4); vine(14, 8, 34, 7, 1);
  stamp(c, V, 'v');
  for (const [x, y] of [[11, 14], [18, 22], [25, 13], [31, 24], [37, 15], [20, 6]]) lemon(c, x, y);
  // frost along the top rail and post caps
  put(c, [[5, 4, 'FFfF'], [12, 4, 'FF'], [24, 4, 'FfFF'], [36, 4, 'FFF'], [1, 0, 'F'], [2, 1, 'F'], [45, 0, 'F'], [44, 1, 'F'], [7, 7, 'f'], [26, 7, 'F'], [26, 8, 'f'], [40, 7, 'F'], [40, 8, 'F'], [40, 9, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ bronze bell body (shared shape, chapter dressing is added by the caller)
export function bellBody(B, cx, top, h, prof, opts = {}) {
  const hwAt = t => { for (let i = 1; i < prof.length; i++) if (t <= prof[i][0]) { const [t0, w0] = prof[i - 1], [t1, w1] = prof[i]; return w0 + (w1 - w0) * (t - t0) / (t1 - t0); } return prof[prof.length - 1][1]; };
  for (let j = 0; j < h; j++) { const t = j / (h - 1), hw = hwAt(t);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) { const u = (x - cx) / hw;
      let col = u < -0.8 ? 'y' : u < -0.45 ? 'Y' : u < 0.3 ? 'y' : 'z';
      if (u > -0.66 && u < -0.5 && t > 0.2 && t < 0.7) col = 'L';
      if (opts.bands) for (const bt of opts.bands) if (Math.abs(t - bt) < 0.5 / h + 0.012) col = u < -0.45 ? 'L' : u < 0.3 ? 'Y' : 'y';
      if (t > 0.93) col = u < -0.4 ? 'L' : u < 0.35 ? 'Y' : 'y';                                      // lip
      B.set(x, top + j, col); } }
  return hwAt;
}

// ------------------------------------------------------------------ c2_bell 32x40: "Mossmouth", the Fifth Bell. Squat, wide-mouthed, moss-grown, kelp over one shoulder.
function bell(f) {
  const c = L(32, 40), B = L(32, 40), M = L(32, 40);
  ell(c, 15.5, 37, 13.5, 2.2, SH);
  // chain rising out of frame
  for (let y = 0; y < 8; y++) c.set(15 + (y % 2), y, y % 2 ? '3' : '4'), c.set(16 - (y % 2), y, '2');
  // crown loop
  put(B, [[13, 6, 'yYYyzz'], [12, 7, 'yY..yz'], [12, 8, 'yY..yz'], [13, 9, 'yYyyzz']]);
  bellBody(B, 15.5, 10, 26, [[0, 5], [0.12, 8], [0.35, 9.5], [0.65, 10.5], [0.86, 12], [1, 13.5]], { bands: [0.3, 0.62] });
  ell(B, 15.5, 35.5, 12.5, 1.6, (x, y, nx) => nx < -0.3 ? 'y' : 'z');                                   // mouth rim seen from above-front
  stamp(c, B, 'z');
  // the mouth: a dark smile under the lip
  put(c, [[8, 36, 'nnnnnnnnnnnnnnnn'], [10, 37, 'nnnnnnnnnnnn']]);
  // moss cap and a kelp strand over the right shoulder
  for (let x = 6; x <= 25; x++) { const d = Math.abs(x - 15.5), top = 11 + Math.round(d * d * 0.045), n = 2 + Math.round(rnd(x, 3, 5) * 3 * (1 - d / 14)); if (d > 9.5) continue;
    for (let i = 0; i < n; i++) M.set(x, top + i - 1, i === 0 ? 'G' : i === n - 1 ? 'g' : 'K'); }
  seg(M, 21, 13, 24, 22, 2, 'g'); seg(M, 24, 22, 23 + f, 30, 2, 'K'); put(M, [[22, 16, 'K'], [25, 25, 'G'], [22 + f, 28, 'O']]);
  put(M, [[9, 20, 'K'], [8, 21, 'Kg'], [9, 22, 'g'], [13, 27, 'KK'], [13, 28, 'g']]);
  stamp(c, M, 'v', { soft: 'v' });
  // rime
  put(c, [[12, 5, 'FFFf'], [11, 6, 'F'], [10, 10, 'FFFFFF6FFF'], [8, 11, 'FF'], [20, 11, 'Ff'], [7, 12, 'F'], [5, 33, 'F'], [5, 34, 'f'], [26, 34, 'F'], [26, 35, 'f'], [3, 35, 'F'], [18, 36, 'F'], [18, 37, 'f']]);
  if (f) star(c, 8, 16, 'L'); else put(c, [[8, 16, '6']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_chalk_notes 32x32: Odile's slate. Notes, a falling chart, and a crab in a hat.
function chalk() {
  const c = L(32, 32), Fm = L(32, 32);
  c.rect(3, 30, 26, 1, SH); c.rect(5, 31, 22, 1, SH);
  Fm.rect(1, 3, 30, 22, 'W'); Fm.rect(1, 3, 30, 1, 't'); Fm.rect(1, 3, 1, 22, 'M'); Fm.rect(30, 4, 1, 21, 'w'); Fm.rect(1, 24, 30, 1, 'w');
  Fm.rect(0, 25, 32, 2, 'M'); Fm.rect(0, 26, 32, 1, 'W');                                                 // chalk ledge
  Fm.rect(4, 27, 2, 4, 'W'); Fm.rect(26, 27, 2, 4, 'W'); Fm.set(4, 27, 'w'); Fm.set(26, 27, 'w');         // legs
  stamp(c, Fm, 'n');
  c.rect(3, 5, 26, 18, '1');
  put(c, [[3, 5, '22222222222222222222222222'], [3, 6, '2'], [3, 7, '2'], [20, 14, '22'], [9, 19, '222'], [24, 9, '2']]);   // slate sheen and smudges
  // lines of writing
  put(c, [[5, 7, '555.55.5555'], [5, 9, '55.5555.55'], [5, 11, '5555.555']]);
  put(c, [[5, 13, '6666666'], [5, 14, 'f.f.f.f']]);                                                          // underlined heading: "colder"
  // chart: each spring a step lower, ending in a frost star
  put(c, [[18, 7, '4'], [18, 8, '4'], [18, 9, '4'], [18, 10, '4'], [18, 11, '4'], [18, 12, '44444444444'], [19, 7, '66'], [21, 8, '66'], [23, 9, '6'], [24, 10, '66'], [26, 11, '6'], [27, 10, 'F'], [26, 9, 'F'], [28, 9, 'F'], [27, 8, 'F']]);
  // the crab in a hat
  put(c, [
    [9, 15, '666'],
    [9, 16, '666'],
    [8, 17, '66666'],
    [6, 18, '6.61616.6'],
    [6, 19, '666666666'],
    [7, 20, '6666666'],
    [6, 21, '6.6...6.6'],
  ]);
  // arrow from the notes to the crab, a tick, and a tally
  put(c, [[16, 18, '5'], [17, 19, '5'], [16, 20, '5'], [14, 19, '555'], [21, 16, '5.5.5.5'], [21, 17, '5.5.5.5'], [21, 18, '5.5.5.5']]);
  // chalk stub and duster on the ledge, frost on the frame
  put(c, [[7, 24, '66'], [20, 24, 'x'], [21, 24, 'xXX'], [2, 2, 'FFF'], [8, 2, 'FfFF'], [17, 2, 'FF'], [24, 2, 'FFFF6'], [1, 3, 'F'], [30, 3, 'F'], [0, 24, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_pane 32x32: a dome pane. `idle` = jammed in the floor after its fall; `fall` = tumbling down (drawn above its shadow marker)
function paneStuck() {
  const c = L(32, 32), G = L(32, 32), I = L(32, 32);
  ell(c, 15.5, 29.5, 11, 2, SH);
  // a leaning quadrilateral of glass: top edge higher on the left
  const quad = (x, y) => { const t = (y - 4) / 25; if (t < 0 || t > 1) return false; const xl = 6 + t * 3 - (y < 9 ? (9 - y) * -0.8 : 0), xr = 22 + t * 4; return x >= xl && x <= xr && y >= 4 + (x - 6) * 0.22; };
  for (let y = 0; y < 30; y++) for (let x = 0; x < 32; x++) if (quad(x, y)) { const d = mod(x + y * 2, 14); G.set(x, y, d < 2 ? '6' : d < 5 ? 'F' : d === 9 ? 'B' : 'f'); }
  // broken corner: bite out the top right
  for (let y = 0; y < 14; y++) for (let x = 14; x < 32; x++) if (x - 14 > (y - 2) * 1.3 + (mod(x, 3) === 0 ? 2 : 0)) G.clr(x, y);
  // cracks
  seg(G, 12, 14, 20, 9, 1, 'B'); seg(G, 12, 14, 9, 22, 1, 'B'); seg(G, 12, 14, 19, 20, 1, 'B'); seg(G, 19, 20, 24, 27, 1, 'b');
  stamp(c, G, 'b');
  // iron frame along the left and bottom edges
  seg(I, 5, 4, 8, 29, 2, '2'); seg(I, 5, 4, 8, 29, 1, '3'); seg(I, 8, 29, 27, 29, 1, '2');
  stamp(c, I, '1');
  // loose shards and rime
  const S = L(32, 32); put(S, [[2, 27, 'F'], [1, 28, 'fFf'], [27, 24, 'F'], [26, 25, 'Ff'], [28, 29, 'fF'], [12, 30, 'Ff']]); stamp(c, S, 'b');
  put(c, [[5, 2, 'F'], [6, 3, 'F6'], [16, 8, '6']]);
  return c.grid();
}
function paneFall(f) {
  const c = L(32, 32), G = L(32, 32), I = L(32, 32);
  // a whole pane seen face-on, tilted a little more each frame
  const sk = f ? 0.32 : -0.18, sq = f ? 0.8 : 1;
  for (let v = -11; v <= 11; v++) for (let u = -10; u <= 10; u++) { const x = Math.round(16 + u + v * sk), y = Math.round(16 + v * sq);
    const edge = Math.abs(u) >= 9 || Math.abs(v) >= 10, bar = u === 0 || v === 0;
    if (edge || bar) I.set(x, y, (u < 0 && edge) || v === -11 || v === -10 ? '3' : '2');
    else { const d = mod(u - v * 2 + 40, 12); G.set(x, y, d < 2 ? '6' : d < 5 ? 'F' : 'f'); } }
  stamp(c, G, null); stamp(c, I, '1');
  put(c, f ? [[4, 2, 'F'], [27, 28, 'F'], [29, 6, '6'], [2, 24, 'f']] : [[3, 5, '6'], [28, 26, 'F'], [26, 3, 'F'], [5, 28, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ c2_dome_window 48x48: the great fan window behind the bell (boss arena set piece)
function domeWindow() {
  const c = L(48, 48), I = L(48, 48), G = L(48, 48);
  const cx = 23.5, cy = 26, R = 22;
  const inside = (x, y) => (y >= cy ? (Math.abs(x - cx) <= R && y <= 42) : ((x - cx) ** 2 + (y - cy) ** 2 <= R * R));
  for (let y = 0; y < 43; y++) for (let x = 0; x < 48; x++) if (inside(x, y)) {
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy), a = Math.atan2(-dy, dx);
    let iron = false;
    if (y < cy) { if (r > R - 3 || Math.abs(r - 11) < 0.8 || r < 3.2) iron = true; for (let k = 1; k < 6; k++) { const ra = k * Math.PI / 6; if (r > 3 && Math.abs(Math.sin(a - ra)) * r < 0.75 && Math.cos(a - ra) > 0) iron = true; } }
    else { if (Math.abs(dx) > R - 2 || mod(Math.round(dx + 0.5), 11) === 0 || y === Math.round(cy) || y === 34) iron = true; }
    if (iron) I.set(x, y, (y < cy && r > R - 3) ? (dx < 4 ? '4' : '3') : dx + dy < -6 ? '3' : '2');
    else { const d = mod(x + y, 13); G.set(x, y, d === 3 || d === 4 ? 'c' : 'k'); }
  }
  // missing panes (dark) and a few frosted ones
  const pane = (x, y) => { if (G.get(x, y) === '.') return; const st = [[x, y]], seen = new Set(); const out = [];
    while (st.length && out.length < 200) { const [px, py] = st.pop(), key = px + ',' + py; if (seen.has(key) || G.get(px, py) === '.') continue; seen.add(key); out.push([px, py]); st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]); } return out; };
  for (const [x, y] of [[30, 12], [12, 30]]) for (const [px, py] of pane(x, y) || []) G.a[py][px] = '0';
  for (const [x, y] of [[14, 14], [36, 22], [28, 38]]) for (const [px, py] of pane(x, y) || []) G.a[py][px] = mod(px + py * 2, 7) < 2 ? 'F' : mod(px + py, 5) === 0 ? 'B' : 'f';
  stamp(c, G, null); stamp(c, I, '1');
  // jagged glass left in the broken panes
  put(c, [[28, 9, 'f'], [29, 10, 'Ff'], [33, 14, 'F'], [32, 15, 'fF'], [9, 28, 'F'], [9, 29, 'fF'], [15, 33, 'Ff'], [16, 32, 'F']]);
  // stone plinth matching the wall face
  c.rect(0, 43, 48, 1, '4'); for (let x = 0; x < 48; x++) { c.set(x, 44, mod(x, 8) === 7 ? '2' : '3'); c.set(x, 45, mod(x + 4, 8) === 7 ? '2' : '3'); c.set(x, 46, '1'); c.set(x, 47, SH); }
  c.rect(0, 26, 2, 17, '2'); c.rect(46, 26, 2, 17, '1');
  // kelp hanging through the broken fan pane, lemons caught in it
  const K = L(48, 48); seg(K, 31, 10, 33, 22, 2, 'g'); seg(K, 33, 22, 31, 33, 2, 'K'); seg(K, 29, 12, 27, 24, 1, 'O'); seg(K, 12, 29, 14, 40, 2, 'g'); put(K, [[34, 17, 'G'], [30, 27, 'G'], [32, 30, 'O'], [13, 35, 'K'], [15, 37, 'G']]);
  stamp(c, K, 'v', { soft: 'v' });
  lemon(c, 33, 25); lemon(c, 13, 38);
  // rime on the arch
  for (let x = 4; x < 44; x++) { const y = Math.round(cy - Math.sqrt(Math.max(0, R * R - (x - cx) ** 2))); if (rnd(x, 2, 8) < 0.7) c.set(x, y, 'F'); if (rnd(x, 3, 8) < 0.25) c.set(x, y + 1, 'f'); }
  put(c, [[22, 23, 'YLY'], [22, 24, 'yYy']]);                                                          // brass boss at the hub
  return c.grid();
}

// ------------------------------------------------------------------ c2_seedpod 16x16: Tanglecrown's lobbed pod (hatches a Thornurchin)
function seedpod(f) {
  const c = L(16, 16), B = L(16, 16);
  ell(c, 7.5, 13.6, 4.5, 1.2, SH);
  ball(B, 7.5, 8 - f, 4.6, 4.8 + f * 0.5, ['O', 'l', 'L']);
  put(B, [[7, 3 - f, 'G'], [8, 2 - f, 'G'], [6, 8 - f, 'O'], [9, 6 - f, 'O'], [8, 10, 'O']]);
  stamp(c, B, 'v');
  put(c, [[5, 5 - f, 'F'], [2, 7 - f, 'i'], [13, 8 - f, 'i']]);
  if (f) put(c, [[8, 6, 'h'], [7, 7, 'h'], [8, 8, 'h'], [2, 5, 'L'], [13, 4, 'L']]);                     // cracking open
  return c.grid();
}
// ------------------------------------------------------------------ spit 8x8: the Spitlily's shot
const SPIT = [P(`
  ........
  ..mmm...
  .mPpPm..
  mPp6pPm.
  mPPpPQm.
  .mQPQm..
  ..mmm...
  ........`), P(`
  ........
  ...mmm..
  .mmPpPm.
  mQPp6pPm
  .mmPPQm.
  ...mmm..
  ........
  ........`)];

export const PROPS = {
  c2_lemon_tree: prop(32, 48, 16, 46, [-5, -6, 10, 6], { idle: still(lemonTree()) }),
  c2_kelp: prop(16, 32, 8, 30, [-4, -4, 8, 4], { idle: anim(520, [kelp(0), kelp(1)]) }),
  c2_planter: prop(32, 20, 16, 18, [-14, -7, 28, 7], { idle: still(planter()) }),
  c2_pot: prop(16, 18, 8, 16, [-5, -5, 10, 5], { idle: still(smallPot()) }),
  c2_can: prop(16, 16, 8, 14, [-5, -4, 10, 4], { idle: still(can()) }),
  c2_lemons: prop(16, 12, 8, 10, null, { idle: still(lemons()) }),
  c2_trellis: prop(48, 36, 24, 35, [-22, -3, 44, 4], { idle: still(trellis()) }),
  c2_bell: prop(32, 40, 16, 38, [-12, -8, 24, 8], { idle: anim(600, [bell(0), bell(1)]) }),
  c2_chalk_notes: prop(32, 32, 16, 31, [-14, -4, 28, 4], { idle: still(chalk()) }),
  c2_pane: prop(32, 32, 16, 30, [-10, -5, 20, 5], { idle: still(paneStuck()), fall: anim(110, [paneFall(0), paneFall(1)]) }),
  c2_dome_window: prop(48, 48, 24, 47, [-24, -8, 48, 8], { idle: still(domeWindow()) }),
  c2_seedpod: prop(16, 16, 8, 14, null, { idle: anim(160, [seedpod(0), seedpod(1)]) }),
  spit: prop(8, 8, 4, 4, null, { fly: anim(120, SPIT) }),
};
