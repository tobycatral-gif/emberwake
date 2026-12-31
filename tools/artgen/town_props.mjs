// Town props (Saltern's Lamp Quarter). Imported by town.mjs. Outlines: n (wood/copper), z (bronze), 1 (iron), v (leaves). Contact shadow: A.
import { Cv, P, ell, ball, stamp, layer, anim, still, shift, rnd, mod, PW, prop } from './envlib.mjs';

// ------------------------------------------------------------------ lamp_post 16x44
const LAMP = PW(16, `
  ................
  .......11.......
  ......1321......
  .....133221.....
  ....13333221....
  ...1111111111...
  ....1oYYYYo1....
  ....1YYLLYY1....
  ....1YL66LY1....
  ....1YL66LY1....
  ....1oYLLYo1....
  ....1ooYYoo1....
  ...1111111111...
  ....13333221....
  .....111111.....
  ......1321......
  ......1321......
  ....1113211111..
  ....1333213321..
  ....1113211111..
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  .....113211.....
  ....13332221....
  ....13322221....
  ...1333322221...
  ...1111111111...
  ..AAAAAAAAAAAA..
  ....AAAAAAAA....
  ................`);
const LAMP2 = LAMP.map((r, i) => i === 7 ? '....1YLLYYY1....' : i === 8 ? '....1Y66LYY1....' : i === 9 ? '....1YL66LY1....' : i === 10 ? '....1oYLLYo1....' : r);

// ------------------------------------------------------------------ crate 16x18, barrel 16x20, bench 24x16
const CRATE = PW(16, `
  .nnnnnnnnnnnnnn.
  nTttttttttttttMn
  ntMMMMwMMMMwMMMn
  ntMMMMwMMMMwMMMn
  nMMMMMwMMMMwMMWn
  nnnnnnnnnnnnnnnn
  nTtttttttttttttn
  ntMMMMMMMMMMMMWn
  ntMWWwWWWwWMMMWn
  ntMWWwWWWMMwWMWn
  ntMWWwWMMwWWWMWn
  ntMWWMMWWwWWWMWn
  ntMMMwWWWwWWWMWn
  ntMMMMMMMMMMMMWn
  nMWWWWWWWWWWWWwn
  .nnnnnnnnnnnnnn.
  .AAAAAAAAAAAAAA.
  ...AAAAAAAAAA...`);
const BARREL = PW(16, `
  ....nnnnnnnn....
  ..nnTtttttttnn..
  .ntMWWWwWWWWMMn.
  .ntWWWWwWWWWWMn.
  .nMMWWWwWWWWMWn.
  n3nMMMMMMMMMWn2n
  n34333333333221n
  ntnMWMMWMMWWWnwn
  nTtMWMMWMMWWWWwn
  ntMMWMMWMMWWWWwn
  ntMMWMMWMMWWWWwn
  ntMMWMMWMMWWWWwn
  ntMMWMMWMMWWWWwn
  n34333333333221n
  n3nMWMMWMMWWWn2n
  .nMMWMMWMMWWWwn.
  ..nnWWWWWWWwnn..
  ....nnnnnnnn....
  ..AAAAAAAAAAAA..
  ....AAAAAAAA....`);
const BENCH = PW(24, `
  .nnnnnnnnnnnnnnnnnnnnnn.
  nTttttttttttttttttttttMn
  nMMMMMMMMMMMMMMMMMMMMMWn
  nnWnnnnnnnnnnnnnnnnnnWnn
  .nWn................nWn.
  nnnnnnnnnnnnnnnnnnnnnnnn
  nTtttttttttttttttttttttn
  ntttttttttttttttttttttMn
  nMMMMMMMMMMMMMMMMMMMMMWn
  nWWWWWWWWWWWWWWWWWWWWWwn
  nnnnnnnnnnnnnnnnnnnnnnnn
  .nMWn..............nMWn.
  .nMWn..............nMWn.
  .nnnn..............nnnn.
  .AAAAAAAAAAAAAAAAAAAAAA.
  ...AAAAAAAAAAAAAAAAAA...`);

// ------------------------------------------------------------------ notice_board 24x28
const NOTICE = PW(24, `
  .nnnnnnnnnnnnnnnnnnnnnn.
  nTttttttttttttttttttttMn
  nMMMMMMMMMMMMMMMMMMMMMWn
  .nnnnnnnnnnnnnnnnnnnnnn.
  ..nwWWWWWWWWWWWWWWWWwn..
  ..nWTTTTTTWWWWW66666Wn..
  ..nWT3333TWWWWW63336Wn..
  ..nWTTTTTTWWWWW66666Wn..
  ..nWT333TTWWWWW63366Wn..
  ..nWTTTTTTWWWWW66655Wn..
  ..nWT33TmmWWWWWWWWWWWn..
  ..nWTTTmXXmWWWLLLLLWWn..
  ..nWtttmXxmWWWLzzzYWWn..
  ..nWWWWWmmWWWWLYYYYWWn..
  ..nwWWWWWWWWWWWWWWWWwn..
  ..nnnnnnnnnnnnnnnnnnnn..
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nMWn..........nMWn...
  ...nnnn..........nnnn...
  ..AAAAAA........AAAAAA..
  ........................`);

// ------------------------------------------------------------------ save_bell 24x36 (bell swings, tassel invites a pull)
const BELL = PW(12, `
  ....zzzz....
  ...zYLLyz...
  ..zYL6Yyyz..
  ..zYLLYyyz..
  ..zYLYYyyz..
  .zYLLYYYyyz.
  .zYLYYYYyyz.
  zYLLYYYYYyyz
  zLYYYYYYYYyz
  zyyyyyyyyyzz
  .zzzzzzzzzz.`);
function saveBell(sw) {
  const c = new Cv(24, 36);
  c.put(PW(24, `
    ..........nnnn..........
    ......nnnnMttMnnnn......
    ..nnnnMtttttttttMMnnnn..
    .nTtttttttttttttttttMWn.
    .nMMMMMMMMMMMMMMMMMMWWn.
    .nnnnnnnnnnnnnnnnnnnnnn.
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWn............nMWn..
    ..nMWnnnnnnnnnnnnnnMWn..
    .nnMWMMMMMMMMMMMMMMMWnn.
    nTtMWWWWWWWWWWWWWWWWMMWn
    nMMWWnnnnnnnnnnnnnnMWWwn
    nnnnnn............nnnnnn
    ........................
    ........................
    ........................`));
  // contact shadow under the feet
  for (let x = 1; x < 23; x++) if (c.get(x, 33) === '.') c.set(x, 33, 'A');
  for (let x = 3; x < 21; x++) c.set(x, 34, 'A');
  // yoke + bell + clapper + pull rope with a red tassel
  c.put(P(`
    1331
    1221`), 10, 6);
  c.put(BELL, 6 + sw, 8);
  const cx = 12 - sw;
  c.put(P(`
    nyYn
    nzyn
    .nn.`), cx - 2, 19);
  for (let y = 22; y <= 26; y++) { c.set(cx - 1, y, 't'); c.set(cx, y, 'M'); }
  c.put(P(`
    mXXm
    mXxm
    mXxm
    .mm.`), cx - 2, 26);
  return c.grid();
}

// ------------------------------------------------------------------ hollow_door 32x48: bronze arch, frost, swirling Hollow
function hollowDoor(f) {
  const c = new Cv(32, 48), cx = 15.5, cy = 16, R = 13.6, r = 9.6, bot = 43;
  const rim = new Cv(32, 48), hol = new Cv(32, 48);
  for (let y = 0; y <= bot; y++) for (let x = 0; x < 32; x++) {
    const dx = x - cx, dy = y - cy, arch = y < cy, d = arch ? Math.hypot(dx, dy) : Math.abs(dx);
    if (d <= r) {                                                      // inside: the Hollow
      const sx = x - cx, sy = (y - 27) * 0.85, a = Math.atan2(sy, sx), rr = Math.hypot(sx, sy);
      const v = Math.sin(2 * a + rr * 0.62 - f * Math.PI / 2);
      let col = v > 0.62 ? '6' : v > 0.05 ? 'F' : v > -0.6 ? 'q' : 'C';
      if (rr < 1.6) col = '6';
      if (d > r - 1.2 && (dx < 0 || arch)) col = v > 0.3 ? 'q' : 'c';    // shadow cast by the rim (top-left)
      hol.set(x, y, col);
    } else if (d <= R) {                                               // bronze rim, 4px
      const t = R - d, lit = arch ? (dx * 0.6 + dy * 0.8) / R < -0.25 : dx < 0;
      let col = t < 1 ? (lit ? 'Y' : 'y') : t < 2.2 ? (lit ? 'L' : 'Y') : t < 3.2 ? (lit ? 'Y' : 'y') : 'z';
      const seg = arch ? Math.abs(mod(Math.atan2(dy, dx) * 180 / Math.PI + 9, 36) - 18) > 16.5 : mod(y - 16, 7) === 6;
      if (seg && t < 3.2) col = 'z';
      rim.set(x, y, col);
    }
  }
  // sill
  for (let x = 2; x < 30; x++) { rim.set(x, 43, 'y'); rim.set(x, 42, x < 16 ? 'Y' : 'y'); } hol.rect(6, 42, 20, 2, '.');
  // frost patch on the paving (instead of a shadow)
  ell(c, 15.5, 44.5, 15, 2.2, (x, y) => ((x + y) % 5 === 0 ? '6' : 'F'));
  for (let x = 2; x < 30; x += 3) c.set(x + (x % 2), 47, 'f');
  stamp(c, hol, null); stamp(c, rim, 'z');
  // snow cap + icicles + frost creeping up the legs
  const cap = [[11, 2, '6666666666'], [9, 3, 'F66'], [20, 3, '66F'], [7, 4, 'F6'], [23, 4, '6F'], [13, 1, 'F6666F']];
  cap.forEach(([x, y, s]) => { for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); });
  [[9, 9, 3], [12, 7, 4], [16, 6, 2], [19, 7, 5], [22, 9, 2]].forEach(([x, y, n]) => { for (let i = 0; i < n; i++) c.set(x, y + i, i === n - 1 ? 'f' : 'F'); });
  [[3, 40], [4, 41], [3, 38], [27, 41], [28, 40], [28, 37], [5, 39]].forEach(([x, y]) => c.set(x, y, 'F'));
  // sparkles drifting out
  [[10, 20], [20, 31], [14, 36], [21, 18]].forEach(([x, y], i) => { if ((i + f) % 2 === 0) { c.set(x, y, '6'); } else c.set(x, y - 1, 'F'); });
  return c.grid();
}

// ------------------------------------------------------------------ tree 32x48: round lemon tree
function tree() {
  const c = new Cv(32, 48);
  ell(c, 16, 45, 9, 2, 'A');
  c.put(P(`
    ..nnnn..
    ..nMWn..
    ..nMWwn.
    ..nMWwn.
    .nMMWwn.
    .nMWWwn.
    .nMWWwn.
    .nMWWwn.
    .nMWWwn.
    .nMWWwn.
    nMMWWwwn
    nMWWWWwn
    nnnnnnnn`), 12, 32);
  const L = new Cv(32, 48);
  // crown = overlapping leaf balls (bumpy outline); each ball takes its tone from where it sits relative to the light
  const lobes = [[15.5, 18, 11.5], [9, 12, 6], [16, 8, 6.5], [23, 12, 5.5], [6, 20, 5], [25, 20, 5], [10, 26, 5.5], [21, 26, 5.5], [15.5, 28, 5]];
  for (const [x, y, r] of lobes) ell(L, x, y, r, r, 'K');
  for (let y = 0; y < 48; y++) for (let x = 0; x < 32; x++) if (L.get(x, y) !== '.') { const d = ((x - 15.5) * 0.6 + (y - 17) * 0.8) / 13.5; L.a[y][x] = d > 0.42 ? 'g' : d < -0.5 ? 'G' : 'K'; }
  // leaf clusters: small crescents, light on the lit side, dark underneath
  const tufts = [[8, 9, 1], [14, 5, 1], [20, 8, 1], [5, 16, 1], [12, 12, 1], [18, 14, 0], [24, 15, 0], [9, 20, 0], [15, 20, 0], [21, 21, -1], [26, 22, -1], [12, 27, -1], [18, 28, -1], [7, 25, -1]];
  for (const [x, y, k] of tufts) { const hi = k > 0 ? 'l' : k === 0 ? 'G' : 'K', lo = k > 0 ? 'K' : k === 0 ? 'g' : 'v';
    for (const [dx, dy, col] of [[0, 0, hi], [1, 0, hi], [2, 1, hi], [-1, 1, hi], [0, 3, lo], [1, 3, lo], [2, 3, lo], [3, 2, lo]]) if (L.get(x + dx, y + dy) !== '.') L.set(x + dx, y + dy, col); }
  // lemons
  [[9, 14], [19, 10], [23, 19], [12, 23], [16, 16], [5, 21], [20, 25]].forEach(([x, y]) => { if (L.get(x, y) === '.') return; L.set(x, y, 'L'); L.set(x + 1, y, 'Y'); L.set(x, y + 1, 'Y'); L.set(x + 1, y + 1, 'y'); L.set(x + 1, y + 2, 'g'); });
  stamp(c, L, 'v');
  return c.grid();
}

// ------------------------------------------------------------------ boat 48x24: Bram's rowing ferry, seen from above, bow to the right
function boat(bob) {
  const c = new Cv(48, 24), L = new Cv(48, 24);
  const half = x => { const t = (x - 2) / 43; return 1.2 + 7.2 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.62); };   // hull half-height, pointed bow
  for (let x = 2; x <= 45; x++) { const h = half(x), top = Math.round(10 - h), botm = Math.round(10 + h);
    for (let y = top; y <= botm; y++) {
      const e = Math.min(y - top, botm - y);
      let col = e === 0 ? (y === top ? 't' : 'M') : e === 1 ? (y < 10 ? 'X' : 'x') : 'W';            // gunwale, red strake, floor
      if (e >= 2 && (x % 7 === 3)) col = 'w';                                                          // ribs
      if (e >= 2 && y === 10) col = 'w';                                                               // keel line
      L.set(x, y, col); } }
  for (const tx of [13, 27]) for (let y = 0; y < 24; y++) for (let x = tx; x < tx + 3; x++) if (['W', 'w'].includes(L.get(x, y))) L.set(x, y, x === tx ? 'T' : 't');   // thwarts
  // shipped oars lying fore-and-aft
  for (let x = 8; x <= 34; x++) { if (L.get(x, 7) !== '.') L.set(x, 7, x > 29 ? 'T' : 'M'); if (L.get(x, 13) !== '.') L.set(x, 13, x > 29 ? 'T' : 'M'); }
  for (let x = 30; x <= 34; x++) { if (['W', 'w'].includes(L.get(x, 6))) L.set(x, 6, 'T'); if (['W', 'w'].includes(L.get(x, 14))) L.set(x, 14, 'T'); }
  // side strake visible below the gunwale (hull side, 3/4 view) + waterline shadow and ripples
  const hullSide = new Cv(48, 24);
  for (let x = 3; x <= 44; x++) { const b = Math.round(10 + half(x)); hullSide.set(x, b + 1, 'W'); hullSide.set(x, b + 2, x % 6 === 0 ? 'w' : 'W'); if (x > 5 && x < 42) hullSide.set(x, b + 3, 'w'); }
  for (let x = 5; x <= 43; x++) { const b = Math.round(10 + half(x)) + 4; c.set(x, b + (x > 8 && x < 40 ? 1 : 0), 'c'); }
  stamp(c, hullSide, 'n'); stamp(c, L, 'n');
  // mooring rope coil at the stern and ripples
  c.put(P(`
    tMt
    M.M
    tMt`), 5, 9);
  const rip = bob ? [[1, 20, 'q66q'], [40, 19, 'q6q'], [20, 23, 'qq']] : [[2, 20, 'q6q'], [39, 19, 'q66q'], [22, 23, 'q6q']];
  rip.forEach(([x, y, s]) => { for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); });
  return bob ? shift(c.grid(), 0, 1) : c.grid();
}

// ------------------------------------------------------------------ net_rack 32x28
function netRack() {
  const c = new Cv(32, 28), F = new Cv(32, 28), N = new Cv(32, 28);
  for (let x = 4; x < 28; x++) c.set(x, 26, 'A'); for (let x = 2; x < 30; x++) c.set(x, 25, x < 7 || x > 24 ? 'A' : '.');
  // frame: two posts and a top pole
  for (const px of [3, 26]) { F.rect(px, 3, 3, 22, 'W'); F.rect(px, 3, 1, 22, 'M'); }
  F.rect(1, 2, 30, 2, 'M'); F.rect(1, 2, 30, 1, 't');
  stamp(c, F, 'n');
  // net: sagging drape between the posts, diamond mesh, cork floats on the hem
  for (let x = 6; x <= 25; x++) { const sag = Math.round(17 + 4 * Math.sin((x - 6) / 19 * Math.PI) + (x % 5 === 0 ? 1 : 0));
    for (let y = 5; y <= sag; y++) { const m = mod(x + y, 4) === 0 || mod(x - y, 4) === 0; N.set(x, y, m ? 'q' : (y < 8 ? 'c' : 'C')); }
    if (x % 5 === 1) { N.set(x, sag + 1, 'o'); N.set(x, sag + 2, 'R'); } }
  stamp(c, N, 'k');
  for (let x = 6; x <= 25; x++) c.set(x, 4, x % 3 === 0 ? 'M' : 't');   // lashing over the pole
  return c.grid();
}

// ------------------------------------------------------------------ shop_stall 48x44: Dunna Pike's chandlery
function shopStall() {
  const c = new Cv(48, 44);
  for (let x = 1; x < 47; x++) c.set(x, 42, 'A'); for (let x = 4; x < 44; x++) c.set(x, 43, 'A');
  // back board and shelf in the awning's shade
  const B = new Cv(48, 44);
  B.rect(4, 12, 40, 16, 'w');
  for (let x = 5; x < 43; x++) { B.set(x, 19, 'W'); B.set(x, 20, 'n'); }
  // shelf goods: lantern, jars, candles
  B.put(P(`
    .zz.
    zYLz
    zyYz
    .zz.`), 7, 15);
  B.put(P(`
    6.6.6
    5.5.5
    5.5.5`), 14, 16);
  B.put(P(`
    .33.
    xXXx
    xXpx`), 22, 16);
  B.put(P(`
    .33.
    gKGg
    gKlg`), 28, 16);
  B.put(P(`
    6.6.6
    5.5.5
    5.5.5`), 35, 16);
  // counter: top with goods, plank front with a little price board
  B.rect(2, 27, 44, 3, 't'); B.rect(2, 27, 44, 1, 'T'); B.rect(2, 30, 44, 11, 'W');
  for (let x = 2; x < 46; x++) { B.set(x, 30, 'w'); B.set(x, 35, 'w'); if (x % 9 === 4) { for (let y = 31; y < 41; y++) B.set(x, y, 'w'); } else { B.set(x, 31, 'M'); B.set(x, 36, 'M'); } }
  B.put(P(`
    nnnnnnnnnnnn
    nTTTTTTTTTTn
    nT33T3T33Tn.
    nTTTTTTTTTTn
    nT3T333T3Tn.
    nTTTTTTTTTTn
    nnnnnnnnnnnn`).map(r => r.replace('n.', 'Tn')), 18, 32);
  // rope coils (left), wick bundles (middle), toffee tins (right) on the counter
  B.put(P(`
    .ntttn.
    ntMnMtn
    nMn.nMn
    ntMnMtn
    .nMMMn.`), 4, 22);
  B.put(P(`
    .ntttn.
    ntMnMtn
    ntMMMtn`), 11, 24);
  B.put(P(`
    .2662662.
    .2652652.
    .2X22X22.
    .2652652.
    .2652652.`), 19, 22);
  B.put(P(`
    ..mmmm.mmmm
    .mXXPpmYYLm
    .mxXXXmyYYm
    mmmmmmmmmm.
    mYYLmpPXm..
    myYYmXXxm..`).map(r => r), 32, 21);
  stamp(c, B, 'n');
  // poles
  const Pl = new Cv(48, 44); Pl.rect(2, 10, 2, 31, 'M'); Pl.rect(3, 10, 1, 31, 'W'); Pl.rect(44, 10, 2, 31, 'M'); Pl.rect(45, 10, 1, 31, 'W');
  stamp(c, Pl, 'n');
  // awning: mustard and cream stripes, lit at the top, scalloped hem
  const A = new Cv(48, 44);
  for (let y = 1; y <= 14; y++) { const inset = y < 10 ? Math.round((10 - y) * 0.45) : 0;
    for (let x = inset; x < 48 - inset; x++) { const stripe = Math.floor((x + 2) / 6) % 2 === 0;
      const hem = y >= 12 && mod(x + 2, 6) >= (y === 12 ? 6 : y === 13 ? 5 : 4) - 0 ? false : true;
      if (y >= 12) { const k = mod(x + 2, 6); if ((y === 13 && (k === 0 || k === 5)) || (y === 14 && (k < 2 || k > 3))) continue; }
      let col = stripe ? (y < 4 ? 'L' : y < 10 ? 'Y' : 'y') : (y < 4 ? '6' : y < 10 ? 'T' : 't');
      if (y === 10 || y === 11) col = stripe ? 'y' : 't';
      if (y === 11) col = stripe ? 'Y' : 'T';
      A.set(x, y, col); } }
  stamp(c, A, 'z');
  return c.grid();
}

// ------------------------------------------------------------------ smith_forge 48x44: Ibb Tace's lantern forge
function smithForge(f) {
  const c = new Cv(48, 44);
  for (let x = 1; x < 47; x++) c.set(x, 42, 'A'); for (let x = 4; x < 44; x++) c.set(x, 43, 'A');
  // brick hearth with a tapering hood
  const H = new Cv(48, 44);
  for (let y = 1; y <= 40; y++) { const inset = y < 12 ? Math.round((12 - y) * 0.6) : 0, x0 = 1 + inset, x1 = 28 - inset;
    for (let x = x0; x <= x1; x++) { const row = y >> 2, off = (row & 1) * 4, bx = mod(x + off, 8), by = y & 3;
      let col = by === 3 || bx === 7 ? 'r' : (by === 0 && bx < 6 ? 'o' : 'R');
      if (x >= x1 - 2 && col !== 'r') col = col === 'o' ? 'R' : 'r';                 // right side in shade
      if (y === 12 || y === 13) col = y === 12 ? 'V' : 'N';                         // stone mantel
      H.set(x, y, col); } }
  H.rect(5, 0, 20, 2, 'N'); H.rect(5, 0, 20, 1, 'V');
  // fire mouth
  for (let y = 18; y <= 34; y++) for (let x = 7; x <= 22; x++) { const dx = (x - 14.5) / 8, top = 18 + Math.round(4 * dx * dx * 1.6); if (y >= top) H.set(x, y, y === top || x === 7 || x === 22 ? 'n' : 'a'); }
  const coals = f ? ['.EoYYoEE.oYEo.', 'EoYLLYoEoYLYoE', 'rEoYYoEEEoYoEr'] : ['.EEoYoE.EoYYE.', 'EoYLYoEoYLLYoE', 'rEoYoEEEoYYoEr'];
  coals.forEach((s, j) => { for (let i = 0; i < s.length; i++) if (s[i] !== '.') H.set(8 + i, 31 + j, s[i]); });
  (f ? [[11, 28, 'o'], [12, 29, 'YY'], [17, 29, 'o'], [18, 30, 'Y']] : [[12, 28, 'o'], [11, 29, 'oY'], [18, 28, 'o'], [17, 29, 'YY']]).forEach(([x, y, s]) => { for (let i = 0; i < s.length; i++) H.set(x + i, y, s[i]); });
  for (let x = 6; x <= 23; x++) { H.set(x, 35, 'V'); H.set(x, 36, 'N'); }          // hearth stone
  stamp(c, H, 'n');
  // lantern rail with two lantern bodies
  const Rl = new Cv(48, 44); Rl.rect(27, 6, 19, 1, '3'); Rl.rect(27, 7, 19, 1, '2'); Rl.rect(44, 6, 2, 35, '2'); Rl.rect(44, 6, 1, 35, '3');
  stamp(c, Rl, '1');
  const lant = P(`
    ..11..
    .zzzz.
    zYLYyz
    zY6Lyz
    zYLYyz
    zyyyyz
    .zzzz.`);
  c.put(lant, 30, 8); c.put(lant.map(r => r.replace('6', 'L').replace(/L/g, 'Y')), 37, 8);
  // anvil on a stump
  const S = new Cv(48, 44);
  S.put(P(`
    MMMMMMMM
    tMWMWMWW
    tMWMWMWW
    tMWMWMWW
    tMWMWMWW
    MMWMWMWw`), 32, 35);
  stamp(c, S, 'n');
  const An = new Cv(48, 44);
  An.put(P(`
    4444444444444.
    34333333333322
    .3333333333322
    ..22333332221.
    ....333322....
    ....333322....
    ...33333222...
    ..3333332222..`), 29, 27);
  stamp(c, An, '1');
  // hammer resting on the anvil + tongs glow
  c.put(P(`
    .1111.
    134421
    .1nn1.
    ..nM..
    ..nM..`), 36, 21);
  return c.grid();
}

export const SPRITES = {
  lamp_post: prop(16, 44, 8, 41, [-3, -4, 6, 4], { idle: anim(300, [LAMP, LAMP2]) }),
  shop_stall: prop(48, 44, 24, 42, [-23, -14, 46, 14], { idle: still(shopStall()) }),
  smith_forge: prop(48, 44, 24, 42, [-23, -14, 46, 14], { idle: anim(260, [smithForge(0), smithForge(1)]) }),
  save_bell: prop(24, 36, 12, 33, [-8, -6, 16, 6], { idle: anim(450, [saveBell(0), saveBell(1), saveBell(0), saveBell(-1)]) }),
  hollow_door: prop(32, 48, 16, 45, null, { idle: anim(200, [0, 1, 2, 3].map(hollowDoor)) }),
  notice_board: prop(24, 28, 12, 26, [-10, -4, 20, 4], { idle: still(NOTICE) }),
  crate: prop(16, 18, 8, 16, [-7, -8, 14, 8], { idle: still(CRATE) }),
  barrel: prop(16, 20, 8, 18, [-6, -7, 12, 7], { idle: still(BARREL) }),
  bench: prop(24, 16, 12, 14, [-11, -6, 22, 6], { idle: still(BENCH) }),
  tree: prop(32, 48, 16, 45, [-4, -5, 8, 5], { idle: still(tree()) }),
  boat: prop(48, 24, 24, 20, null, { idle: anim(600, [boat(0), boat(1)]) }),
  net_rack: prop(32, 28, 16, 25, [-14, -4, 28, 4], { idle: still(netRack()) }),
};
