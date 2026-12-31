// Chapter 1 props (The Wringing Yards). Outlines: 2 (linen, foam), n (wood, copper), 1 (iron), z (bronze), k (teal). Contact shadow: H.
import { Cv, P, PW, ell, ball, stamp, anim, still, shift, shear, rnd, mod, prop } from './envlib.mjs';
const SH = 'H';
const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };

// ------------------------------------------------------------------ frost-stiff sheets (shared by linen_line, sheet_hang)
// one hanging sheet on layer L: columns x0..x1, from row top to a jagged frozen hem around row bot. sway shifts the hem sideways.
function sheet(L, x0, x1, top, bot, sway, seed) {
  const w = x1 - x0;
  for (let x = x0; x <= x1; x++) {
    const u = (x - x0) / w, hem = bot + Math.round(1.4 * Math.sin(u * Math.PI * 2.2 + seed) + (rnd(x, seed, 3) < 0.3 ? 1 : 0));
    for (let y = top; y <= hem; y++) {
      const v = (y - top) / (hem - top), sx = x + Math.round(sway * v * v * 1.6);
      const fold = Math.sin(u * Math.PI * (2 + (seed % 2)) + seed * 1.7 + v * 0.8);
      let col = fold > 0.72 ? '5' : '6';
      if (x === x1 || (x === x1 - 1 && v > 0.3)) col = '5';
      if (fold > 0.93 && v > 0.25) col = '4';
      if (hem - y < 2) col = (x + y) % 3 === 0 ? 'f' : 'F';                    // frozen hem
      else if (hem - y < 5 && rnd(x, y, seed) < 0.3) col = 'F';
      if (y === top) col = '5';
      L.set(sx, y, col);
    }
    if (rnd(x, seed, 9) < 0.22) { const n = 1 + Math.floor(rnd(x, seed, 10) * 3); for (let i = 1; i <= n; i++) L.set(x + Math.round(sway * 1.6), hem + i, i === n ? 'f' : 'F'); }   // icicles
  }
}
const PEG = P(`
  nn
  tM
  tM
  nn`);
function linenLine(sway) {
  const c = new Cv(48, 36);
  // shadows
  for (let x = 5; x < 43; x++) c.set(x, 33, SH); c.rect(0, 33, 5, 2, SH); c.rect(43, 33, 5, 2, SH);
  // posts with a cross-peg at the top
  const Po = new Cv(48, 36);
  for (const px of [1, 44]) { Po.rect(px, 2, 3, 31, 'W'); Po.rect(px, 2, 1, 31, 'M'); Po.rect(px, 2, 3, 1, 't'); }
  stamp(c, Po, 'n');
  // the line
  for (let x = 4; x <= 43; x++) c.set(x, 4 + Math.round(1.3 * Math.sin((x - 4) / 39 * Math.PI)), 'w');
  // three sheets of different lengths
  const S = new Cv(48, 36);
  sheet(S, 6, 19, 5, 27, sway, 1); sheet(S, 22, 30, 6, 22, -sway, 2); sheet(S, 33, 41, 5, 29, sway, 4);
  stamp(c, S, '2');
  for (const x of [8, 17, 23, 29, 34, 40]) c.put(PEG, x, 3);
  return c.grid();
}
function sheetHang(sway) {
  const c = new Cv(48, 40), S = new Cv(48, 40);
  for (let x = 0; x < 48; x++) c.set(x, 2, x % 4 === 3 ? 'M' : 'w');
  sheet(S, 2, 45, 3, 33, sway, 6);
  // frost flowers on the cloth
  for (const [x, y] of [[10, 12], [24, 9], [36, 15], [17, 22], [31, 25], [41, 8], [7, 26]]) { const sx = x + Math.round(sway * ((y - 3) / 30) ** 2 * 1.6);
    if (S.get(sx, y) !== '.') { S.set(sx, y, 'f'); S.set(sx - 1, y, 'F'); S.set(sx + 1, y, 'F'); S.set(sx, y - 1, 'F'); S.set(sx, y + 1, 'F'); } }
  stamp(c, S, '2');
  for (const x of [4, 14, 24, 33, 42]) c.put(PEG, x, 1);
  return c.grid();
}

// ------------------------------------------------------------------ wash_tub 24x20: wooden tub of grey suds
function washTub() {
  const c = new Cv(24, 20), L = new Cv(24, 20);
  ell(c, 11.5, 17.5, 10, 1.6, SH);
  for (let y = 5; y <= 16; y++) { const t = (y - 5) / 11, hw = 10.4 - 1.4 * t - (y > 14 ? (y - 14) * 1.2 : 0);
    for (let x = Math.ceil(11.5 - hw); x <= Math.floor(11.5 + hw); x++) { const u = (x - 11.5) / hw;
      let col = u < -0.72 ? 'M' : u < -0.3 ? 't' : u < 0.35 ? 'M' : u < 0.75 ? 'W' : 'w';
      if (mod(x, 3) === 1 && col !== 'w') col = col === 't' ? 'M' : 'W';
      if (y === 9 || y === 14) col = u < -0.3 ? '4' : u < 0.4 ? '3' : '2';        // iron hoops
      L.set(x, y, col); } }
  ell(L, 11.5, 5.5, 10.4, 4.2, (x, y, nx, ny) => ny < -0.1 ? 't' : 'M');            // rim
  ell(L, 11.5, 5.5, 8.8, 3.1, (x, y, nx, ny) => { const r = rnd(x, y, 5); return ny < -0.55 ? '3' : r < 0.2 ? '4' : r < 0.42 ? '6' : '5'; });   // grey suds
  put(L, [[6, 4, '66'], [7, 5, '6'], [13, 6, '66'], [16, 4, '6'], [10, 3, '6']]);
  stamp(c, L, 'n');
  put(c, [[4, 2, '6'], [3, 3, '65'], [18, 1, '5']]);                                 // a bubble drifting off
  return c.grid();
}

// ------------------------------------------------------------------ mangle 24x32: cast-iron wringer
function mangle() {
  const c = new Cv(24, 32), F = new Cv(24, 32), R = new Cv(24, 32), Cl = new Cv(24, 32);
  c.rect(1, 30, 20, 1, SH); c.rect(3, 31, 16, 1, SH);
  F.rect(3, 4, 2, 23, '2'); F.rect(3, 4, 1, 23, '3'); F.rect(17, 4, 2, 23, '2'); F.rect(17, 4, 1, 23, '3');   // uprights
  F.rect(2, 3, 18, 2, '2'); F.rect(2, 3, 17, 1, '4');                                                       // top bar
  F.rect(10, 1, 2, 2, '3'); F.rect(7, 0, 8, 1, '4');                                                       // pressure screw
  F.rect(5, 21, 12, 2, '2'); F.rect(5, 21, 12, 1, '3');                                                    // drip rail
  F.rect(1, 27, 6, 3, '2'); F.rect(1, 27, 5, 1, '3'); F.rect(15, 27, 6, 3, '2'); F.rect(15, 27, 5, 1, '3');    // feet
  stamp(c, F, '1');
  for (const y of [7, 13]) { R.rect(5, y, 12, 5, 'M'); R.rect(5, y, 12, 1, 'T'); R.rect(5, y + 1, 12, 1, 't'); R.rect(5, y + 4, 12, 1, 'W'); R.set(5, y + 2, 't'); }
  stamp(c, R, 'n');
  // crank wheel and handle on the right
  const K = new Cv(24, 32);
  put(K, [[20, 8, '33'], [19, 9, '3..3'], [19, 10, '3..2'], [19, 11, '3..2'], [20, 12, '22']]); K.rect(20, 9, 2, 3, '.');
  K.set(20, 10, '4'); K.set(21, 10, '2'); K.rect(22, 11, 1, 5, 'W'); K.set(22, 11, 'M');
  stamp(c, K, '1');
  // a wrung sheet coming out between the rollers
  for (let y = 12; y <= 24; y++) for (let x = 8; x <= 13; x++) Cl.set(x + (y > 20 ? 1 : 0), y, x === 13 ? '5' : (x === 10 && y > 14) ? '5' : y >= 23 ? 'F' : '6');
  stamp(c, Cl, '2');
  return c.grid();
}

// ------------------------------------------------------------------ pump 16x28: hand pump, copper spout with an icicle
function pump() {
  const c = new Cv(16, 28), B = new Cv(16, 28), Sp = new Cv(16, 28), Hd = new Cv(16, 28);
  ell(c, 8, 26, 6, 1.4, SH);
  B.rect(7, 7, 4, 17, '3'); B.rect(7, 7, 1, 17, '4'); B.rect(10, 7, 1, 17, '2');      // body
  B.rect(6, 5, 6, 2, '3'); B.rect(6, 5, 5, 1, '4'); B.rect(8, 3, 2, 2, '3');            // cap
  B.rect(5, 23, 8, 3, '3'); B.rect(5, 23, 7, 1, '4'); B.rect(12, 24, 1, 2, '2');        // base
  B.rect(7, 15, 4, 1, '2');
  stamp(c, B, '1');
  Hd.line(10, 4, 14, 2, '3'); Hd.line(14, 2, 14, 11, '3'); Hd.set(14, 11, '2'); Hd.set(14, 10, '2');   // lever
  stamp(c, Hd, '1');
  Sp.rect(2, 10, 5, 3, 'R'); Sp.rect(2, 10, 5, 1, 'o'); Sp.rect(2, 12, 5, 1, 'r'); Sp.rect(1, 12, 3, 3, 'R'); Sp.set(1, 12, 'o'); Sp.set(3, 14, 'r');   // spout
  stamp(c, Sp, 'n');
  put(c, [[2, 16, 'F'], [1, 16, 'F'], [2, 17, 'F'], [1, 17, 'f'], [2, 18, 'F'], [2, 19, 'f'], [1, 24, 'F6F'], [0, 25, 'fFFf']]);   // icicle + frozen splash
  return c.grid();
}

// ------------------------------------------------------------------ small hand-drawn props
const BASKET = PW(16, `
  ....22222222....
  ..226666665522..
  .26656666666552.
  .26666665666652.
  nTtttttttttttMMn
  nMtMtMtMtMtMtMWn
  .nWtMtMtMtMtMWn.
  .nMtMtMtMtMtMWn.
  .nWMtMtMtMtMWWn.
  .nMtMtMtMtMtMWn.
  ..nWtMtMtMtMWn..
  ..nMMtMtMtMWWn..
  ...nWWWWWWWWn...
  ....nnnnnnnn....
  ..HHHHHHHHHHHH..
  ....HHHHHHHH....`);
const SOAP_CRATE = PW(16, `
  .nnnnnnnnnnnnnn.
  nMttttttttttttWn
  ntn6pppn6TTTnnWn
  ntnpPPPnTtttn6pn
  ntnnnnnnnnnnnpPn
  ntn6TTTn6pppnnWn
  nMnTtttnpPPPnWWn
  nnnnnnnnnnnnnnnn
  nTtttttttttttttn
  ntMMMMMMMMMMMMWn
  ntMWWwWWWwWWWMWn
  ntMWqCCCCCCqWMWn
  ntMWC6C66C6CWMWn
  ntMWqCCCCCCqWMWn
  nMWWWWWWWWWWWWwn
  .nnnnnnnnnnnnnn.
  .HHHHHHHHHHHHHH.
  ...HHHHHHHHHH...`);
const WICK_PACK = PW(16, `
  ....22...22.....
  ...2662.2662....
  ...265222652.n..
  ..n2XX2n2XX2nMn.
  .nnnnnnnnnnnnMn.
  .nTtttttttttMnn.
  .ntttttttttttMn.
  nnMMMMnYLnMMMWnn
  nMnttttnnttttnWn
  nMnttttttttttnWn
  nWnttMMMMMMttnwn
  nWnMMMMMMMMMMnwn
  .nnWWWWWWWWWWnn.
  ..nnnnnnnnnnnn..
  .HHHHHHHHHHHHHH.
  ...HHHHHHHHHH...`);
const SIGN = PW(16, `
  .kkkkkkkkkkkkkk.
  kqqqqqqqqqqqqqCk
  kq666666666666ck
  kq622626226266ck
  kq666666666665ck
  kq626226262665ck
  kq666666666655ck
  kq622622626655ck
  kq666666655555ck
  kCccccccccccccck
  .kkkkkkkkkkkkkk.
  ......nMWn......
  ......nMWn......
  ......nMWn......
  ......nMWn......
  ......nMWn......
  ......nMWn......
  ......nnnn......
  ....HHHHHHHH....
  ................`);
const CHEST_CLOSED = PW(16, `
  ................
  ................
  ..zzzzzzzzzzzz..
  .zMtttyLYttttMz.
  zMtMMMyYYMMMMMWz
  zMMMWWyYyWWWWWWz
  zzzzzzzzzzzzzzzz
  zYLYYYYzzYYYYYyz
  zyyyyyzLYzyyyyyz
  zMMMMMzYyzMMMMWz
  zMMWWWWzzWWWWWWz
  zWWWWWWyyWWWWWwz
  zYYYYYYYYYYYYyyz
  .zzzzzzzzzzzzzz.
  .HHHHHHHHHHHHHH.
  ...HHHHHHHHHH...`);
const CHEST_OPEN = PW(16, `
  ..zzzzzzzzzzzz..
  .zwwwwyYywwwwwz.
  zwwnnnyYynnnwwwz
  zwnnnnyYynnnnwwz
  zyYYYYYYYYYYYyyz
  zzzzzzzzzzzzzzzz
  zn0n0L0nn0Y0nn0z
  zYLYYYYzzYYYYYyz
  zyyyyyz00zyyyyyz
  zMMMMMzyyzMMMMWz
  zMMWWWWzzWWWWWWz
  zWWWWWWyyWWWWWwz
  zYYYYYYYYYYYYyyz
  .zzzzzzzzzzzzzz.
  .HHHHHHHHHHHHHH.
  ...HHHHHHHHHH...`);

// ------------------------------------------------------------------ foam_pile 24x14 (walk-through) and foam_roller 24x24 (hazard)
function foamPile(f) {
  const c = new Cv(24, 14), L = new Cv(24, 14);
  const blobs = [[5, 8, 4, 3], [11, 6, 5, 4.4], [17, 8, 5, 3.2], [8, 9, 4, 2.4], [14, 9, 4, 2.6], [20, 9.5, 2.5, 1.8]];
  blobs.forEach(([x, y, rx, ry], i) => ball(L, x, y - (f && i === 1 ? 1 : 0), rx, ry + (f && i === 2 ? 0.6 : 0), ['5', '6', '6']));
  for (let x = 0; x < 24; x++) for (let y = 12; y < 14; y++) L.clr(x, y);
  put(L, f ? [[9, 5, 'q'], [16, 7, 'F'], [5, 8, 'F'], [12, 8, 'f']] : [[10, 4, 'q'], [17, 6, 'F'], [4, 7, 'F'], [13, 8, 'f']]);
  stamp(c, L, '3');
  for (let x = 2; x < 22; x++) if (c.get(x, 12) === '.') c.set(x, 12, SH);
  return c.grid();
}
function foamRoller(f) {
  const c = new Cv(24, 24), L = new Cv(24, 24), cx = 11.5, cy = 10.5, R = 9.4;
  ell(L, cx, cy, R, R, (x, y, nx, ny) => { const d = nx * 0.6 + ny * 0.8; return d > 0.72 ? '4' : d > 0.36 ? '5' : '6'; });
  const a0 = f * Math.PI / 8;
  for (let k = 0; k < 4; k++) {                                   // packed bubbles turning with the roll
    const a = a0 + k * Math.PI / 2, bx = cx + Math.cos(a) * 5.6, by = cy + Math.sin(a) * 5.6;
    ell(L, bx, by, 2.1, 2.1, (x, y, nx, ny) => (nx * 0.6 + ny * 0.8 > 0.2 ? 'f' : 'F')); L.set(Math.round(bx - 1), Math.round(by - 1), '6');
    const b = a + Math.PI / 4, ix = cx + Math.cos(b) * 2.6, iy = cy + Math.sin(b) * 2.6; L.set(Math.round(ix), Math.round(iy), 'q'); L.set(Math.round(ix) + 1, Math.round(iy), '5');
    const o = a + Math.PI / 4, ox = cx + Math.cos(o) * 8.2, oy = cy + Math.sin(o) * 8.2; if (L.get(Math.round(ox), Math.round(oy)) !== '.') L.set(Math.round(ox), Math.round(oy), 'f');
  }
  stamp(c, L, '2');
  // foam flecks thrown off behind
  put(c, f % 2 ? [[1, 4, '6'], [0, 15, '5'], [22, 2, '6']] : [[2, 3, '6'], [1, 16, '6'], [23, 5, '5']]);
  return c.grid();
}

// ------------------------------------------------------------------ warm_spring 24x26: copper basin of steaming warm water (safe point)
function warmSpring(f) {
  const c = new Cv(24, 26), L = new Cv(24, 26);
  // warm light on the floor instead of a dark shadow
  ell(c, 11.5, 23.6, 11, 1.9, (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? 'o' : 'Y'));
  for (let y = 11; y <= 22; y++) { const t = (y - 11) / 11, hw = t < 0.55 ? 10.5 - 6 * (t / 0.55) ** 1.6 : t < 0.8 ? 3.2 : 3.2 + (t - 0.8) * 16;
    for (let x = Math.ceil(11.5 - hw); x <= Math.floor(11.5 + hw); x++) { const u = (x - 11.5) / hw; L.set(x, y, u < -0.6 ? 'R' : u < -0.15 ? 'o' : u < 0.45 ? 'R' : 'r'); } }
  ell(L, 11.5, 11, 10.6, 3.6, (x, y, nx, ny) => ny < 0 ? 'o' : 'R');                                     // rim
  ell(L, 11.5, 11, 8.8, 2.4, (x, y, nx, ny) => { const d = nx * nx + ny * ny; return d < 0.25 ? 'L' : d < 0.7 ? 'Y' : 'o'; });   // glowing water
  put(L, f === 0 ? [[7, 11, '6'], [14, 10, '6']] : f === 1 ? [[9, 10, '6'], [15, 11, '6']] : [[6, 11, '6'], [12, 12, '6']]);
  put(L, [[4, 15, 'L'], [5, 16, 'o'], [10, 21, 'o']]);
  stamp(c, L, 'n');
  // steam
  const st = [
    [[8, 7, '65'], [7, 5, '66'], [8, 3, '6'], [14, 6, '66'], [15, 4, '65'], [14, 2, '6'], [11, 8, '5']],
    [[7, 6, '66'], [8, 4, '65'], [7, 2, '6'], [15, 7, '65'], [14, 5, '66'], [15, 3, '6'], [11, 6, '6'], [11, 7, '5']],
    [[8, 5, '66'], [7, 3, '65'], [8, 1, '6'], [14, 8, '6'], [15, 6, '66'], [14, 4, '65'], [11, 4, '6'], [10, 5, '65']],
  ][f];
  put(c, st);
  put(c, f === 1 ? [[2, 20, 'E'], [21, 19, 'Y']] : [[3, 19, 'Y'], [20, 20, 'E']]);                     // ember motes
  return c.grid();
}

// ------------------------------------------------------------------ tinpenny_bell 32x40: the Sixth Bell, half sunk in suds
function tinpenny() {
  const c = new Cv(32, 40), L = new Cv(32, 40), Fo = new Cv(32, 40);
  ell(c, 15.5, 37, 14, 2, SH);
  // chain
  for (let y = 0; y < 8; y++) { const k = y % 4; c.set(15, y, k < 2 ? '3' : '1'); c.set(16, y, k < 2 ? '1' : '3'); if (k === 0) { c.set(14, y, '1'); c.set(17, y, '1'); } }
  // crown
  L.rect(13, 7, 6, 2, 'y'); L.rect(13, 7, 3, 1, 'Y'); L.rect(14, 6, 4, 1, 'y');
  for (let y = 9; y <= 33; y++) { const t = (y - 9) / 24, hw = 5 + 6.2 * Math.pow(t, 0.55) + (t > 0.82 ? (t - 0.82) * 14 : 0);
    for (let x = Math.ceil(15.5 - hw); x <= Math.floor(15.5 + hw); x++) { const u = (x - 15.5) / hw;
      let col = u < -0.78 ? 'y' : u < -0.42 ? 'Y' : u < 0.3 ? 'y' : 'z';
      if (col === 'y' && (Math.sin(x * 0.9 + y * 0.35) + Math.sin(y * 0.8 - x * 0.3) > 0.9)) col = 'O';   // verdigris tarnish in soft patches
      if (y === 26 || y === 28) col = u < 0.3 ? 'z' : 'n';                               // cast bands
      if (y === 27) col = u < -0.4 ? 'Y' : 'y';
      L.set(x, y, col); } }
  put(L, [[12, 12, 'L'], [11, 13, 'L'], [11, 14, 'Y'], [10, 17, 'L']]);
  // rime on the shoulders
  put(L, [[11, 9, 'F66666F'], [10, 10, 'F6F'], [18, 10, 'F6'], [9, 11, 'F'], [20, 11, 'F'], [9, 13, 'f'], [21, 14, 'F'], [8, 16, 'F'], [14, 11, 'F'], [17, 12, 'f']]);
  const sheared = new Cv(32, 40); sheared.put(shear(L.grid(), y => (y - 9) * -0.09 + 1));
  stamp(c, sheared, 'z');
  // suds heap swallowing the lip
  [[4, 33, 5, 4], [11, 34, 5, 3.6], [19, 33, 6, 4.4], [26, 34.5, 4, 3], [15, 31.5, 4, 2.6], [8, 30.5, 3, 2.2], [23, 30, 3, 2]].forEach(([x, y, rx, ry]) => ball(Fo, x, y, rx, ry, ['5', '6', '6']));
  for (let x = 0; x < 32; x++) for (let y = 38; y < 40; y++) Fo.clr(x, y);
  put(Fo, [[5, 31, 'q'], [20, 31, 'F'], [12, 33, 'f'], [26, 33, 'q'], [16, 30, 'F']]);
  stamp(c, Fo, '3');
  return c.grid();
}

// ------------------------------------------------------------------ waylamp 16x36: bronze waymark post with a lamp-cup
function waylamp(state) {
  const c = new Cv(16, 36), L = new Cv(16, 36);
  ell(c, 7.5, 34, 5.5, 1.3, state ? 'o' : SH);
  L.rect(7, 13, 2, 18, 'y'); L.rect(7, 13, 1, 18, 'Y');                                  // post
  for (const y of [16, 24]) { L.rect(6, y, 4, 2, 'y'); L.rect(6, y, 2, 1, 'Y'); L.set(9, y + 1, 'z'); }
  L.rect(4, 30, 8, 3, 'y'); L.rect(4, 30, 7, 1, 'Y'); L.rect(5, 28, 6, 2, 'y'); L.set(5, 28, 'Y'); L.rect(10, 31, 2, 2, 'z');   // plinth
  // cup
  put(L, [[3, 7, 'YYYYYYYYYy'], [3, 8, 'YLYyyyyyyz'], [4, 9, 'YYyyyyyz'], [4, 10, 'YLyyyyzz'], [5, 11, 'Yyyyzz'], [6, 12, 'Yyyz']]);
  put(L, state ? [[4, 7, 'oYLLLLYo']] : [[4, 7, '11222211']]);
  stamp(c, L, 'z');
  if (!state) put(c, [[5, 6, 'F'], [10, 6, 'F6'], [3, 9, 'F'], [12, 9, 'f'], [12, 10, 'F']]);     // cold: rime on the rim
  else {
    const fl = state === 1 ? P(`
      ...n....
      ..nEn...
      ..nEon..
      .nEoYEn.
      .nEYLoEn
      nEoL6YEn
      nEYL6LoE`) : P(`
      ....n...
      ...nEn..
      ..nEoEn.
      .nEoYon.
      nEoYLEn.
      nEYL6YEn
      EoL66LEn`);
    c.put(fl, 4, 0);
    put(c, state === 1 ? [[2, 3, 'Y'], [13, 1, 'o']] : [[13, 4, 'Y'], [2, 1, 'o']]);
  }
  return c.grid();
}

export const PROPS = {
  linen_line: prop(48, 36, 24, 33, [-22, -3, 44, 4], { idle: anim(700, [linenLine(0), linenLine(1)]) }),
  wash_tub: prop(24, 20, 12, 17, [-10, -8, 20, 8], { idle: still(washTub()) }),
  mangle: prop(24, 32, 12, 30, [-9, -6, 18, 6], { idle: still(mangle()) }),
  pump: prop(16, 28, 8, 26, [-5, -5, 10, 5], { idle: still(pump()) }),
  basket: prop(16, 16, 8, 14, [-6, -6, 12, 6], { idle: still(BASKET) }),
  soap_crate: prop(16, 18, 8, 16, [-7, -8, 14, 8], { idle: still(SOAP_CRATE) }),
  foam_pile: prop(24, 14, 12, 12, null, { idle: anim(600, [foamPile(0), foamPile(1)]) }),
  wick_pack: prop(16, 16, 8, 14, [-6, -5, 12, 5], { idle: still(WICK_PACK) }),
  warm_spring: prop(24, 26, 12, 23, [-9, -7, 18, 7], { idle: anim(250, [0, 1, 2].map(warmSpring)) }),
  tinpenny_bell: prop(32, 40, 16, 37, [-12, -8, 24, 8], { idle: still(tinpenny()) }),
  sheet_hang: prop(48, 40, 24, 38, null, { idle: anim(700, [sheetHang(0), sheetHang(1)]) }),
  waylamp: prop(16, 36, 8, 33, [-4, -4, 8, 4], { unlit: still(waylamp(0)), lit: anim(250, [waylamp(1), waylamp(2)]) }),
  sign: prop(16, 20, 8, 18, [-5, -3, 10, 3], { idle: still(SIGN) }),
  foam_roller: prop(24, 24, 12, 20, null, { idle: anim(120, [0, 1, 2, 3].map(foamRoller)) }),
  chest: prop(16, 16, 8, 14, [-7, -7, 14, 7], { closed: still(CHEST_CLOSED), open: still(CHEST_OPEN) }),
};
