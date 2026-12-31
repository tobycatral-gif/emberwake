// Chapter 4 props (The Cinder Vaults). Outlines: 0 (iron), z (bronze), n (wood, leather, brick). Contact shadow: a.
// Iron 1 2 3 4, bronze z y Y L, cold fire b B f F, live coal n r E o Y L, frost F f on top edges.
import { Cv, P, PW, ell, ball, stamp, anim, still, rnd, mod, prop, put, seg, limb, tone, poly, icicle, star } from './c45lib.mjs';
const SH = 'a';
// column shade across a rounded iron form: u -1..1 left to right, light from the left
const iron = u => u < -0.82 ? '2' : u < -0.3 ? '3' : u < 0.4 ? '2' : '1';
const bronzeU = u => u < -0.8 ? 'y' : u < -0.25 ? 'Y' : u < 0.4 ? 'y' : 'z';

// ------------------------------------------------------------------ c4_furnace 48x48: a cold blast furnace, rimed, a blue pilot flame behind the grate
function furnace(f) {
  const c = new Cv(48, 48), B = new Cv(48, 48), Ch = new Cv(48, 48);
  ell(c, 24, 45, 22, 2.3, SH);
  // chimney
  for (let y = 3; y <= 15; y++) for (let x = 19; x <= 28; x++) Ch.set(x, y, iron((x - 23.5) / 5));
  for (let x = 18; x <= 29; x++) { Ch.set(x, 2, '4'); Ch.set(x, 3, iron((x - 23.5) / 6)); Ch.set(x, 4, '1'); }
  put(Ch, [[18, 1, 'FFFfFFFFfFFF'], [19, 0, 'FF.FFF.FF']]);
  stamp(c, Ch, '0');
  // body: domed drum
  const cx = 23.5, top = 12, dome = 12, bot = 44;
  for (let y = top; y <= bot; y++) { const d = y < top + dome ? Math.sqrt(1 - ((top + dome - y) / (dome + 0.5)) ** 2) : 1, hw = 20.5 * d + (y > 41 ? (y - 41) * 0.5 : 0);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) { const u = (x - cx) / hw;
      let col = iron(u);
      if ((y === 30 || y === 31 === false && y === 37) && u > -0.9) col = col === '3' ? '2' : '1';            // plate seams
      if (y === 30 || y === 37) col = u < 0.4 ? '1' : '0';
      if ((y === 33 || y === 26) && mod(x, 6) === 1 && Math.abs(u) < 0.9) col = '4';                          // rivets
      if (y === 22 || y === 23 || y === 41 || y === 42) col = y % 2 === 0 || y === 41 ? bronzeU(u) : (u < 0.4 ? 'y' : 'z');   // bronze hoops
      if (y === 23 || y === 42) col = u < 0.4 ? 'z' : 'z';
      B.set(x, y, col); } }
  // rime cap on the dome with frozen runs
  for (let y = top; y <= top + 5; y++) for (let x = 6; x <= 41; x++) if (B.get(x, y) !== '.') { const edge = B.get(x, y - 1) === '.'; if (edge || (y <= top + 2 && rnd(x, y, 5) < 0.75) || rnd(x, y, 6) < 0.25) B.set(x, y, edge || rnd(x, y, 7) < 0.6 ? 'F' : 'f'); }
  for (const [x, n] of [[8, 3], [12, 5], [17, 2], [31, 4], [36, 6], [40, 3]]) for (let i = 0; i < n; i++) if (B.get(x, top + 4 + i) !== '.') B.set(x, top + 4 + i, i === n - 1 ? 'f' : 'F');
  stamp(c, B, '0');
  // fire door: arched frame, blue pilot flame, grate bars
  const D = new Cv(48, 48);
  for (let y = 26; y <= 40; y++) { const hw = y < 31 ? 8.5 * Math.sqrt(1 - ((31 - y) / 5.6) ** 2) : 8.5;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) { const e = Math.min(hw - Math.abs(x - cx), y - 25.2 + (y < 31 ? 0 : 9)); D.set(x, y, 'u'); } }
  // flames
  for (let x = 17; x <= 30; x++) { const h = 3.5 + 2.6 * Math.sin(x * 1.1 + f * 2.1) + 1.4 * Math.sin(x * 2.3 + f); for (let i = 0; i < h; i++) { const y = 39 - i; if (D.get(x, y) === 'u') D.set(x, y, i < h * 0.3 ? 'F' : i < h * 0.65 ? 'f' : 'B'); } }
  for (let x = 17; x <= 30; x++) if (D.get(x, 40) === 'u') D.set(x, 40, 'b');
  // frame
  const Fr = new Cv(48, 48);
  for (let y = 25; y <= 41; y++) for (let x = 13; x <= 34; x++) { if (D.get(x, y) !== '.') continue; let near = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) if (D.get(x + dx, y + dy) !== '.') near = true; if (near && y <= 40) Fr.set(x, y, x < 22 ? '4' : x < 28 ? '3' : '2'); }
  stamp(c, Fr, '0');
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const k = D.get(x, y); if (k !== '.') c.set(x, y, k); }
  for (const x of [18, 21, 24, 27, 30]) for (let y = 27; y <= 40; y++) if (D.get(x, y) !== '.') c.set(x, y, y < 29 ? '1' : '0');
  for (let x = 16; x <= 31; x++) if (D.get(x, 34) !== '.' && c.get(x, 34) !== '0') c.set(x, 34, '1');
  // icicles on the door arch and the lower hoop
  icicle(c, 20, 27, 2); icicle(c, 26, 27, 3); icicle(c, 7, 43, 2); icicle(c, 38, 43, 2);
  put(c, [[10, 18, 'F'], [9, 19, 'Ff'], [33, 16, 'F'], [38, 24, 'F']]);
  if (f) put(c, [[24, 24, 'f'], [22, 25, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ c4_bellows 32x32: forge bellows that breathe on their own (3 frames)
function bellows(open) {      // open 0 (shut) .. 2 (wide)
  const c = new Cv(32, 32), Lth = new Cv(32, 32), Wd = new Cv(32, 32), Ir = new Cv(32, 32), Nz = new Cv(32, 32);
  ell(c, 15, 29.5, 13, 1.6, SH);
  // iron trestle
  seg(Ir, 7, 25, 5, 28, 2, '2'); seg(Ir, 21, 25, 23, 28, 2, '2'); Ir.rect(5, 24, 19, 1, '3'); put(Ir, [[5, 28, '33'], [23, 28, '33']]);
  stamp(c, Ir, '0');
  const yT = [17, 13, 9][open], hx = 24, hy = 21;
  // leather lung: pleated wedge between the boards
  for (let x = 3; x <= hx; x++) { const t = (hx - x) / (hx - 3), y0 = Math.round(hy - 1 + (yT + 2 - hy + 1) * t), y1 = 22;
    for (let y = y0; y <= y1; y++) { const pl = mod(x, 3); let col = pl === 0 ? 'w' : pl === 1 ? 'M' : 'W'; if (open === 0 && pl === 1) col = 'W'; if (y === y1) col = 'w'; Lth.set(x, y, col); } }
  stamp(c, Lth, 'n');
  // boards: bottom fixed, top hinged at the nozzle end
  Wd.rect(2, 23, 23, 2, 'W'); Wd.rect(2, 23, 23, 1, 'M');
  const Tp = new Cv(32, 32);
  for (let x = 1; x <= hx + 1; x++) { const t = (hx - x) / (hx - 3), y = Math.round(hy - 2 + (yT - hy + 2) * t); Tp.set(x, y, 't'); Tp.set(x, y + 1, 'M'); if (x < 3 || rnd(x, 3, 3) < 0.5) Tp.set(x, y, 'F'); }
  stamp(c, Wd, 'n'); stamp(c, Tp, 'n');
  // brass studs along the top board, handle knob at the wide end
  for (const x of [6, 11, 16, 21]) { const t = (hx - x) / (hx - 3), y = Math.round(hy - 2 + (yT - hy + 2) * t); c.set(x, y + 1, 'Y'); }
  put(c, [[0, yT - 1, 'nn'], [0, yT, 'nMn'], [0, yT + 1, 'nn']]);
  // nozzle
  Nz.rect(25, 20, 3, 4, 'y'); Nz.rect(25, 20, 3, 1, 'Y'); Nz.rect(28, 21, 3, 2, 'y'); Nz.rect(28, 21, 3, 1, 'Y'); Nz.set(27, 23, 'z');
  stamp(c, Nz, 'z');
  icicle(c, 29, 24, open === 0 ? 2 : 3);
  if (open === 0) put(c, [[31, 20, 'F'], [31, 22, 'F'], [30, 19, 'f']]);          // a cold breath leaves the nozzle
  if (open === 1) put(c, [[31, 21, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ small hand-drawn pieces
const ANVIL = PW(24, `
  ........................
  ........................
  .....0000000000000000...
  ..000F4FF4444444444430..
  .0F44333333333333333210.
  ..00033333333333322210..
  .....00222222222211000..
  .......0322222221100....
  .......0332222221110....
  ......033322222211110...
  .....03333322222211110..
  .....00000000000000000..
  ....nTttttttttttttMMWn..
  ....ntMMMMMMWMMMMMMWwn..
  ....nMMMWMMMMMMMWMMWwn..
  ....nMMMMMMMMWMMMMWWwn..
  ....nMWMMMMMMMMMMWWwwn..
  ....nWWWWWWWWWWWWWwwwn..
  .....nnnnnnnnnnnnnnnn...
  ...aaaaaaaaaaaaaaaaaaaa.
  .....aaaaaaaaaaaaaaaa...
  ........................`);
const INGOTS = PW(16, `
  ................
  ................
  ....zzzzzzzz....
  ...zFFLFLLYYz...
  ...zLYYYYYYyz...
  ...zyyyyyyyzz...
  .zzzzzzzzzzzzzz.
  zLLLLLYYzLLLLYYz
  zYYYYYYyzYYYYYyz
  zyyyyyyzzyyyyyzz
  .zzzzzzzzzzzzzz.
  .aaaaaaaaaaaaaa.
  ...aaaaaaaaaa...
  ................
  ................
  ................`);

// ------------------------------------------------------------------ c4_crucible 24x24: iron pot of blue bronze on a tripod
function crucible(f) {
  const c = new Cv(24, 24), Lg = new Cv(24, 24), Pt = new Cv(24, 24);
  ell(c, 11.5, 21.5, 9, 1.5, SH);
  seg(Lg, 5, 15, 3, 20, 2, '2'); seg(Lg, 18, 15, 20, 20, 2, '1'); seg(Lg, 11, 17, 11, 21, 2, '2');
  stamp(c, Lg, '0');
  for (let y = 5; y <= 18; y++) { const t = (y - 5) / 13, hw = 9.4 - 3.4 * t * t - (y > 16 ? 1.2 : 0);
    for (let x = Math.ceil(11.5 - hw); x <= Math.floor(11.5 + hw); x++) Pt.set(x, y, iron((x - 11.5) / hw)); }
  ell(Pt, 11.5, 5.5, 9.4, 3.3, (x, y, nx, ny) => ny < -0.2 ? '4' : '3');                                     // rim
  ell(Pt, 11.5, 5.6, 7.8, 2.3, (x, y, nx, ny) => { const s = Math.sin(x * 1.2 + f * 2.4) + ny; return ny < -0.6 ? 'b' : s > 0.9 ? 'F' : s > 0.1 ? 'f' : 'B'; });   // the melt
  put(Pt, [[20, 6, '3'], [21, 7, '32'], [4, 11, '4'], [4, 12, '4'], [5, 14, '4']]);                             // pouring lip, glints
  stamp(c, Pt, '0');
  put(c, f ? [[8, 1, 'f'], [14, 0, 'F'], [12, 2, 'f']] : [[9, 0, 'F'], [15, 1, 'f'], [11, 2, 'f']]);            // cold sparks rising
  put(c, [[2, 9, '00'], [1, 10, '0330'], [2, 11, '00']]); put(c, [[20, 9, '00'], [19, 10, '0210'], [20, 11, '00']]);   // lugs
  return c.grid();
}

// ------------------------------------------------------------------ c4_coal_cart 32x24: iron tub cart heaped with coal
function coalCart() {
  const c = new Cv(32, 24), Tb = new Cv(32, 24), Co = new Cv(32, 24), Wh = new Cv(32, 24);
  ell(c, 15.5, 22, 13, 1.5, SH);
  // coal heap
  for (let x = 5; x <= 26; x++) { const h = 4.5 * Math.sin((x - 4) / 23 * Math.PI) + 1.2 * Math.sin(x * 1.7); for (let i = 0; i <= h; i++) { const y = 8 - i; const r = rnd(x, y, 4); Co.set(x, y, r < 0.18 ? '2' : r < 0.5 ? 'a' : '1'); } }
  put(Co, [[9, 6, 'E'], [10, 6, 'o'], [15, 4, 'o'], [16, 5, 'E'], [21, 7, 'E'], [13, 7, 'r'], [19, 5, 'r'], [12, 4, '3'], [18, 3, '3'], [23, 6, '3']]);
  stamp(c, Co, '0');
  for (let y = 8; y <= 17; y++) { const t = (y - 8) / 9, x0 = Math.round(3 + 3 * t), x1 = Math.round(28 - 3 * t);
    for (let x = x0; x <= x1; x++) { const u = (x - 15.5) / 13; let col = u < -0.75 ? '3' : u < 0.45 ? '2' : '1'; if (y === 8) col = u < 0.5 ? '4' : '3'; if (y === 9) col = '3'; if (y === 13 && mod(x, 5) === 2) col = '4'; if (mod(x, 9) === 4 && y > 9) col = '1'; Tb.set(x, y, col); } }
  stamp(c, Tb, '0');
  for (const wx of [9, 22]) { ell(Wh, wx, 19, 2.6, 2.6, (x, y, nx, ny) => nx * nx + ny * ny < 0.2 ? '4' : nx + ny < -0.3 ? '3' : '2'); }
  stamp(c, Wh, '0');
  c.rect(11, 18, 10, 1, '1');
  put(c, [[4, 7, 'F'], [27, 7, 'F'], [5, 7, 'f']]);
  return c.grid();
}

// ------------------------------------------------------------------ c4_chain_hook 16x40: a hoist chain and hook hanging from the dark (walk-through)
function chainHook() {
  const c = new Cv(16, 40), Ch = new Cv(16, 40), Hk = new Cv(16, 40);
  ell(c, 8, 37.5, 4, 1.2, SH);
  for (let y = 0; y < 20; y += 5) { put(Ch, [[7, y, '33'], [6, y + 1, '3..2'], [6, y + 2, '3..2'], [7, y + 3, '22']]); put(Ch, [[7, y + 3, '43'], [7, y + 4, '32']]); }
  stamp(c, Ch, '0');
  put(Hk, [[6, 20, '3332'], [5, 21, '344332'], [5, 22, '333322'], [6, 23, '2221'], [7, 24, '32'], [7, 25, '32'], [7, 26, '322'], [8, 27, '332'], [9, 28, '32'], [9, 29, '32'], [4, 28, '3'], [4, 29, '32'], [4, 30, '332.322'], [5, 31, '33322'], [6, 32, '222']]);
  stamp(c, Hk, '0');
  put(c, [[5, 20, 'F'], [6, 19, 'FF'], [4, 27, 'F']]); icicle(c, 6, 33, 2); icicle(c, 8, 33, 3);
  return c.grid();
}

// ------------------------------------------------------------------ c4_sluice 32x40: pour gate at the head of a floor lane. anims idle (shut) and pour (open, 2 frames)
function sluice(mode, f = 0) {
  const c = new Cv(32, 40), Fr = new Cv(32, 40), Br = new Cv(32, 40);
  ell(c, 15.5, 37.5, 14, 1.8, SH);
  // housing
  for (let y = 6; y <= 31; y++) for (let x = 3; x <= 28; x++) { const u = (x - 15.5) / 13; let col = u < -0.8 ? '3' : u < 0.5 ? '2' : '1'; if (y === 6) col = '4'; if (y === 7) col = '3'; if ((y === 12 || y === 28) && true) col = '1'; if ((y === 10 || y === 30) && mod(x, 5) === 0) col = '4'; Fr.set(x, y, col); }
  // opening
  for (let y = 13; y <= 27; y++) { const hw = y < 17 ? 6.5 * Math.sqrt(1 - ((17 - y) / 4.6) ** 2) : 6.5; for (let x = Math.ceil(15.5 - hw); x <= Math.floor(15.5 + hw); x++) Fr.set(x, y, 'u'); }
  stamp(c, Fr, '0');
  // gate plate (shut covers the opening; open is drawn up into the housing)
  const gy0 = mode === 'idle' ? 15 : 8, gy1 = mode === 'idle' ? 27 : 14;
  for (let y = gy0; y <= gy1; y++) for (let x = 10; x <= 21; x++) if (mode !== 'idle' || c.get(x, y) === 'u') c.set(x, y, y === gy0 ? '4' : (x === 10 ? '3' : x === 21 ? '1' : (y % 4 === 1 ? '1' : '2')));
  if (mode !== 'idle') { c.rect(9, 7, 14, 1, '0'); c.rect(9, 15, 14, 1, '0'); c.rect(9, 8, 1, 7, '0'); c.rect(22, 8, 1, 7, '0'); }
  // valve wheel on top
  put(Br, [[13, 0, 'YYYYYY'], [12, 1, 'Yy....yz'], [12, 2, 'YyyYYyyz'], [12, 3, 'yy....zz'], [13, 4, 'yyzzzz'], [15, 5, 'yz']]);
  // bronze chute lip
  Br.rect(7, 28, 17, 3, 'y'); Br.rect(7, 28, 17, 1, 'Y'); Br.rect(8, 31, 15, 2, 'y'); Br.rect(8, 32, 15, 1, 'z'); put(Br, [[8, 28, 'L'], [9, 28, 'L']]);
  stamp(c, Br, 'z');
  if (mode === 'idle') { put(c, [[15, 33, 'B'], [15, 34, 'f'], [15, 36, 'B']]); }
  else { // the pour: a rope of blue bronze over the lip and down to the floor
    for (let y = 18; y <= 37; y++) { const w = y < 28 ? 5 : 4 + Math.round(Math.sin(y * 1.3 + f * 2) * 0.6); for (let i = -w; i <= w; i++) { const x = 15 + i + (y > 28 ? 0 : 0); const a = Math.abs(i) / w; c.set(x, y, a > 0.85 ? 'b' : a > 0.5 ? 'B' : ((y + f * 2) % 5 < 2 ? 'F' : 'f')); } }
    for (let i = -8; i <= 8; i++) { c.set(15 + i, 38, Math.abs(i) > 6 ? 'b' : 'B'); if (Math.abs(i) < 7) c.set(15 + i, 37, Math.abs(i) > 4 ? 'B' : 'f'); }
    put(c, f ? [[5, 35, 'f'], [26, 34, 'f'], [3, 37, 'B'], [28, 37, 'B']] : [[6, 34, 'f'], [25, 35, 'f'], [4, 37, 'B'], [27, 36, 'B']]);
  }
  // rime
  put(c, [[3, 5, 'FFFfFF'], [22, 5, 'FFfFFFF'], [4, 4, 'FF'], [24, 4, 'FF']]); icicle(c, 4, 32, 3); icicle(c, 27, 32, 2);
  return c.grid();
}

// ------------------------------------------------------------------ c4_coal_vault 48x44: iron shelves of jarred heartcoals, each still glowing
const JAR = [PW(6, `
  .zyyz.
  .4554.
  455554
  4oYYo4
  4YLLY5
  4oYYo4
  4EooE4
  .4444.`), PW(6, `
  .zyyz.
  .4554.
  455554
  4EooE4
  4oYYo5
  4oYLo4
  4EEoE4
  .4444.`)];
function coalVault(f) {
  const c = new Cv(48, 44), Fr = new Cv(48, 44);
  for (let x = 1; x < 47; x++) c.set(x, 42, SH); for (let x = 4; x < 44; x++) c.set(x, 43, SH);
  // back panel and frame
  Fr.rect(3, 4, 42, 34, '1');
  for (let y = 5; y < 38; y++) for (let x = 5; x < 43; x++) if (rnd(x, y, 8) < 0.04) Fr.set(x, y, '0');
  Fr.rect(1, 3, 3, 39, '2'); Fr.rect(1, 3, 1, 39, '3'); Fr.rect(44, 3, 3, 39, '2'); Fr.rect(46, 3, 1, 39, '1');
  Fr.rect(1, 2, 46, 3, '2'); Fr.rect(1, 2, 46, 1, '4');
  for (const y of [14, 25, 36]) { Fr.rect(3, y, 42, 2, '2'); Fr.rect(3, y, 42, 1, '3'); }
  stamp(c, Fr, '0');
  // warm light pooled on each shelf behind the jars
  for (const y of [13, 24, 35]) for (let x = 5; x < 43; x++) c.set(x, y, (x + (f ? 1 : 0)) % 7 < 4 ? 'r' : 'n');
  // jars, five to a shelf
  [6, 17, 28].forEach((y, r) => { for (let i = 0; i < 5; i++) { const x = 6 + i * 7 + (r === 1 ? 1 : 0); c.put(JAR[(i + r + f) % 2], x, y - 0); } });
  // paper tags on a few
  put(c, [[8, 15, 'T'], [22, 15, 'T'], [37, 26, 'T'], [16, 26, 'T'], [29, 37, 'T'], [9, 37, 'T']]);
  // rime on the top rail, feet
  put(c, [[2, 1, 'FFFFfFFFF.FFfFFF..FFFFFfFF.FFFfFFFFF.FFFFFf'], [4, 0, 'FF..F...FFF....FF...F..FFF....FF..F']]);
  icicle(c, 7, 5, 2); icicle(c, 20, 5, 3); icicle(c, 33, 5, 2); icicle(c, 41, 5, 3);
  return c.grid();
}

// ------------------------------------------------------------------ c4_bell 32x40: Brazen Nan, the Third Bell. Squat and wide, trunnion lugs, on a firebrick plinth.
function bell(f) {
  const c = new Cv(32, 40), Bl = new Cv(32, 40), Pl = new Cv(32, 40);
  ell(c, 15.5, 37.5, 15, 1.8, SH);
  // plinth of firebrick
  for (let y = 29; y <= 36; y++) for (let x = 2; x <= 29; x++) { const row = (y - 29) >> 2, ry = (y - 29) & 3, bx = mod(x + row * 4, 8); let col = ry === 3 || bx === 7 ? 'n' : ry === 0 ? 'R' : 'r'; if (y === 29) col = 'R'; if (x > 25 && col !== 'n') col = 'r'; Pl.set(x, y, col); }
  stamp(c, Pl, 'n');
  // crown: a heavy lifting ring
  put(Bl, [[13, 2, 'yYYYYz'], [12, 3, 'yY....yz'], [12, 4, 'yY....yz'], [12, 5, 'yYYYYyzz'], [13, 6, 'yyyyzz']]);
  // body
  const cx = 15.5;
  for (let y = 7; y <= 30; y++) { const t = (y - 7) / 23; let hw = 5.6 + 4.6 * Math.sin(Math.min(t / 0.42, 1) * Math.PI / 2) + (t > 0.62 ? ((t - 0.62) / 0.38) ** 1.6 * 3.2 : 0); if (y === 30) hw -= 0.8;
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) { const u = (x - cx) / hw; let col = bronzeU(u);
      if (u > -0.62 && u < -0.42 && y > 11 && y < 25) col = 'L';                                       // long glint
      if (y === 16 || y === 26) col = u < 0.4 ? 'z' : 'z';                                             // reeded bands
      if ((y === 17 || y === 27) && col !== 'z') col = col === 'L' ? 'L' : u < -0.25 ? 'L' : 'Y';
      if (y >= 20 && y <= 22 && mod(Math.round(x - cx + 16), 5) === 0 && Math.abs(u) < 0.9) col = y === 21 ? 'L' : 'z';   // rivet row
      Bl.set(x, y, col); } }
  // trunnion lugs
  put(Bl, [[4, 12, 'yY'], [3, 13, 'yYYy'], [3, 14, 'yyyz'], [4, 15, 'zz'], [26, 12, 'Yy'], [25, 13, 'YYyz'], [25, 14, 'yyzz'], [26, 15, 'zz']]);
  // slag crust climbing from the lip, a crack
  for (let x = 3; x <= 28; x++) { const h = Math.round(0.6 + 1.5 * Math.max(0, Math.sin(x * 0.9 + 1)) + rnd(x, 2, 2) * 0.8); for (let i = 0; i < h; i++) if (Bl.get(x, 30 - i) !== '.') Bl.set(x, 30 - i, i === h - 1 && h > 1 ? '2' : '1'); }
  put(Bl, [[21, 18, 'z'], [22, 19, 'z'], [21, 20, 'z'], [22, 22, 'z'], [23, 23, 'z'], [22, 24, 'z']]);
  // rime cap on crown and shoulders
  for (let y = 2; y <= 12; y++) for (let x = 4; x <= 27; x++) if (Bl.get(x, y) !== '.' && Bl.get(x, y - 1) === '.') { Bl.set(x, y, 'F'); if (rnd(x, y, 3) < 0.55 && Bl.get(x, y + 1) !== '.') Bl.set(x, y + 1, rnd(x, y, 4) < 0.5 ? 'f' : 'F'); }
  stamp(c, Bl, 'z');
  icicle(c, 4, 16, 2); icicle(c, 27, 16, 3); icicle(c, 3, 31, 2);
  // a low ember glow in the plinth vent: the hearth is nearly out
  put(c, [[13, 33, 'nnnnnn'], [13, 34, f ? 'nrEErn' : 'nrEorn'], [13, 35, f ? 'nEoYEn' : 'nEYoEn'], [13, 36, 'nnnnnn']]);
  if (f) star(c, 9, 9, 'F', '6'); else put(c, [[9, 9, 'F']]);
  return c.grid();
}

export const PROPS = {
  c4_bell: prop(32, 40, 16, 38, [-13, -9, 26, 9], { idle: anim(600, [bell(0), bell(1)]) }),
  c4_coal_vault: prop(48, 44, 24, 42, [-23, -9, 46, 9], { idle: anim(420, [coalVault(0), coalVault(1)]) }),
  c4_sluice: prop(32, 40, 16, 38, [-13, -8, 26, 8], { idle: still(sluice('idle')), pour: anim(140, [sluice('pour', 0), sluice('pour', 1)]) }),
  c4_furnace: prop(48, 48, 24, 46, [-21, -13, 42, 13], { idle: anim(300, [furnace(0), furnace(1)]) }),
  c4_bellows: prop(32, 32, 16, 30, [-13, -7, 26, 7], { idle: anim(380, [bellows(0), bellows(1), bellows(2), bellows(1)]) }),
  c4_anvil: prop(24, 22, 12, 20, [-9, -7, 18, 7], { idle: still(ANVIL) }),
  c4_crucible: prop(24, 24, 12, 22, [-9, -7, 18, 7], { idle: anim(320, [crucible(0), crucible(1)]) }),
  c4_coal_cart: prop(32, 24, 16, 22, [-13, -8, 26, 8], { idle: still(coalCart()) }),
  c4_ingots: prop(16, 16, 8, 12, [-7, -6, 14, 6], { idle: still(INGOTS) }),
  c4_chain_hook: prop(16, 40, 8, 38, null, { idle: still(chainHook()) }),
};
