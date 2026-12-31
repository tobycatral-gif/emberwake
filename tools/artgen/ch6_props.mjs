// The Undertide (chapter 6): props, all prefixed c6_. Source for src/art/ch6.js (run: node tools/artgen/build_ch6.mjs).
// Bone = N V T with an `a` outline; iron = 1 2 3 with rust r R; frost F f on top edges; ember gold only in the bell and Odile's lantern.
import { Cv, P, PW, ell, stamp, anim, still, rnd, prop } from './envlib.mjs';
import { M, mbez, mdisc, mell, mrect, mline, mpoly, mget, shade, fill, rime, clone, blit, put } from './ch6_lib.mjs';

const BONE = ['N', 'V', 'T'], IRON = ['1', '2', '3'], STONE = ['2', 'N', 'V'];
const frostOn = (s, p = 0.8) => (x, y) => rnd(x, y, s) < p;
const rust = (c, s, p = 0.1) => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const k = c.a[y][x]; if ((k === '2' || k === '3') && rnd(x, y, s) < p) c.a[y][x] = k === '3' ? 'R' : 'r'; } return c; };

// ------------------------------------------------------------------ whale ribs
function ribLayer(w, h, p0, p1, p2, r0, r1, seed, frostTo) {
  const m = M(w, h); mbez(m, p0, p1, p2, t => r0 + (r1 - r0) * t, 120);
  const L = new Cv(w, h); shade(L, m, BONE);
  // growth rings: a faint darker notch every few px up the shaft
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (L.a[y][x] === 'V' && y % 7 === 3 && y > frostTo && mget(m, x + 1, y) && mget(m, x - 1, y)) L.a[y][x] = 'N';
  rime(L, (x, y) => y < frostTo && rnd(x, y, seed) < 0.85);
  return L;
}
function socket(c, cx, by) {   // a stone footing with a contact shadow
  ell(c, cx, by, 6, 1.6, 'u');
  put(c, [[cx - 4, by - 4, '11111111'], [cx - 5, by - 3, '1333333221'], [cx - 5, by - 2, '1322222221'], [cx - 5, by - 1, '1222222211'], [cx - 4, by, '11111111']]);
}
function ribArch() {
  const c = new Cv(48, 56);
  socket(c, 7, 53); socket(c, 40, 53);
  stamp(c, ribLayer(48, 56, [41, 50], [46, 6], [20, 4], 2.7, 1.2, 5, 30), 'a');     // far rib
  stamp(c, ribLayer(48, 56, [6, 50], [1, 6], [27, 4], 2.7, 1.2, 3, 30), 'a');       // near rib crosses over it
  // iron lashing at the crown, two icicles
  put(c, [[21, 1, '1111'], [20, 2, '132221'], [20, 3, '13r221'], [20, 4, '132221'], [20, 5, '122211'], [20, 6, '111111'], [21, 2, 'F'], [22, 2, 'f'],
    [22, 7, 'F'], [22, 8, 'f'], [22, 9, 'B'], [25, 7, 'F'], [25, 8, 'B']]);
  // socket lips drawn over the rib feet
  put(c, [[2, 51, '1333333221'], [35, 51, '1333333221'], [2, 52, '1222222211'], [35, 52, '1222222211'], [3, 53, '11111111'], [36, 53, '11111111']]);
  return c.grid();
}
function rib() {
  const c = new Cv(24, 44);
  ell(c, 7, 41, 6, 1.6, 'u');
  stamp(c, ribLayer(24, 44, [7, 39], [2, 3], [20, 5], 2.7, 1.1, 9, 24), 'a');
  put(c, [[2, 39, '1333333221'], [2, 40, '1222222211'], [3, 41, '11111111'], [20, 7, 'F'], [20, 8, 'B']]);
  return c.grid();
}

// ------------------------------------------------------------------ broken column 16x30
function column() {
  const c = new Cv(16, 30), flute = ['T', 'V', 'N', 'V', 'V', 'N', '2'], top = [6, 4, 3, 5, 7, 6, 5];
  ell(c, 8, 27, 7, 1.6, 'u');
  const L = new Cv(16, 30);
  for (let i = 0; i < 7; i++) for (let y = top[i]; y <= 22; y++) L.set(4 + i, y, (y === 12 || y === 18) ? (i === 0 ? 'N' : '2') : flute[i]);
  for (let x = 3; x <= 11; x++) { L.set(x, 21, x === 3 ? 'T' : x > 9 ? '2' : 'V'); L.set(x, 22, x > 9 ? '2' : 'N'); }                    // torus
  for (let x = 2; x <= 12; x++) for (let y = 23; y <= 26; y++) L.set(x, y, y === 23 ? (x > 10 ? 'N' : 'T') : x > 10 ? '2' : x === 2 ? 'T' : 'V');   // plinth
  for (let x = 2; x <= 12; x++) L.set(x, 26, '2');
  rime(L, (x, y) => y < 10);
  stamp(c, L, 'a');
  // a fallen drum chip at the foot, barnacles on the plinth
  put(c, [[12, 24, '.aa'], [12, 25, 'aVNa'], [12, 26, 'aN2a'], [13, 27, 'aa'], [5, 25, 'N'], [8, 24, 'N']]);
  return c.grid();
}

// ------------------------------------------------------------------ drowned street lamp 16x44 (the town's lamp, a long time under)
const LAMP_DEAD = PW(16, `
  ................
  .......FF.......
  ......FFFf......
  .....FFf321.....
  ....1Ff33221....
  ...1111111111...
  ....1uUUUUu1....
  ....1UUbbUU1....
  ....1Ub22bU1....
  ....1Ub21bU1....
  ....1uUbbUu1....
  ....1uuUUuu1....
  ...1111111111...
  ....13333221....
  .....111111.....
  ......1321......
  ......1321......
  ....111321FFF1..
  ....1FF321f321..
  ....1113211111..
  ......1321.F....
  ......1321.f....
  ......1r21.B....
  ......1r21......
  ......1321......
  ......1321......
  ......13r1......
  ......1321......
  ......1321......
  ......1321......
  ......1r21......
  ......1r21......
  ......1321......
  ......1321......
  ......1321......
  ......1321......
  .....113211.....
  ....13332221....
  ....1N322N21....
  ...13N3322221...
  ...1111111111...
  ..uuuuuuuuuuuu..
  ....uuuuuuuu....
  ................`);
const lampLit = f => { const g = LAMP_DEAD.map(r => r.split(''));
  const glass = f ? ['oYYYYo', 'YYLLYY', 'YL66LY', 'YLL6LY', 'oYLLYo', 'ooYYoo'] : ['oYYYYo', 'YYLLYY', 'YL66LY', 'YL66LY', 'oYLLYo', 'ooYYoo'];
  glass.forEach((row, j) => { for (let i = 0; i < 6; i++) g[6 + j][5 + i] = row[i]; });
  return g.map(r => r.join('')); };

// ------------------------------------------------------------------ the Rode: the giant chain rising out of its anchor block, 32x64
function rode(f) {
  const c = new Cv(32, 64);
  ell(c, 16, 60, 13, 2.2, 'u');
  // anchor block
  const B = new Cv(32, 64), bm = M(32, 64); mrect(bm, 5, 51, 22, 9); shade(B, bm, ['1', '2', '3']);
  put(B, [[6, 55, '2222212222222221222'], [9, 52, '1'], [9, 53, '1'], [20, 56, '1'], [20, 57, '1'], [20, 58, '1'], [12, 56, '1'], [12, 57, '1'], [12, 58, '1']]);
  rime(B, frostOn(11, 0.7));
  stamp(c, B, '0');
  const face = (cy, cx) => { const m = M(32, 64); mell(m, cx, cy, 6, 7.4); mell(m, cx, cy, 2.6, 4.2, false); const L = new Cv(32, 64); shade(L, m, IRON); rust(L, cy, 0.14); rime(L, frostOn(cy, 0.75)); stamp(c, L, '0'); };
  const edge = (cy, cx) => { const m = M(32, 64); mrect(m, cx - 2, cy - 7, 4, 15); mset4(m, cx, cy); const L = new Cv(32, 64); shade(L, m, IRON);
    for (let y = cy - 6; y <= cy + 6; y++) { L.set(cx - 1, y, '3'); L.set(cx, y, '2'); } rust(L, cy + 3, 0.16); rime(L, frostOn(cy, 0.9)); stamp(c, L, '0'); };
  const mset4 = (m, cx, cy) => { for (const [x, y] of [[cx - 2, cy - 7], [cx + 1, cy - 7], [cx - 2, cy + 7], [cx + 1, cy + 7]]) m[y] && (m[y][x] = false); };
  // staple in the block, then links bottom to top; edge-on links pass through the flat ones
  face(31, 16); face(9, 16);
  edge(42, 16); edge(20, 16);
  put(c, [[10, 51, '0000'], [18, 51, '0000'], [10, 52, '0320'], [18, 52, '0320'], [10, 53, '0220'], [18, 53, '0210']]);
  // a warm spark climbing the links: a voice going up the chain
  const sp = f ? [[15, 24, 'L'], [13, 6, 'Y']] : [[17, 38, 'L'], [15, 15, 'Y']];
  put(c, sp);
  return c.grid();
}

// ------------------------------------------------------------------ anchor stones 24x20: a holed mooring stone with a chain through it, and a smaller one
function anchorStones() {
  const c = new Cv(24, 20);
  ell(c, 12, 17, 11, 2, 'u');
  const m = M(24, 20); mell(m, 9.5, 9, 7.6, 7.2); mell(m, 9.5, 8.5, 2.3, 2.3, false);
  const L = new Cv(24, 20); shade(L, m, STONE);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 24; x++) if (L.a[y][x] === 'N') { const d = (x - 9.5) * 0.6 + (y - 9) * 0.8; if (d > 3.4) L.a[y][x] = '2'; else if (d < -4.4) L.a[y][x] = 'V'; }
  rime(L, (x, y) => y < 6 && rnd(x, y, 4) < 0.85);
  stamp(c, L, 'a');
  for (let y = 6; y <= 11; y++) for (let x = 7; x <= 12; x++) if (!m[y][x] && Math.hypot(x - 9.5, y - 8.5) < 2.9) c.set(x, y, y <= 7 ? '0' : 'u');     // the hole, dark under its upper lip
  // chain: one link through the hole, two hanging in front
  put(c, [[9, 9, '00'], [8, 10, '0R30'], [8, 11, '03.0'], [8, 12, '02r0'], [9, 13, '00'], [9, 13, '00'], [9, 14, '030'], [9, 15, '020'], [8, 16, '0R20'], [8, 17, '0220'], [9, 18, '00']]);
  const m2 = M(24, 20); mell(m2, 18.5, 13.5, 4.2, 3.6); const L2 = new Cv(24, 20); shade(L2, m2, STONE);
  for (let y = 0; y < 20; y++) for (let x = 0; x < 24; x++) if (L2.a[y][x] === 'N' && (x - 18.5) * 0.6 + (y - 13.5) * 0.8 > 1.2) L2.a[y][x] = '2';
  rime(L2, (x, y) => rnd(x, y, 8) < 0.6);
  stamp(c, L2, 'a'); put(c, [[3, 11, '2'], [2, 12, '2u2'], [3, 13, '2'], [19, 14, '2']]);
  return c.grid();
}

// ------------------------------------------------------------------ frost crystals 16x22
function frost(f) {
  const c = new Cv(16, 22);
  ell(c, 8, 19, 7, 1.8, 'u');
  const spike = (bx, by, tx, ty, w) => { const L = new Cv(16, 22);
    const m = M(16, 22); mpoly(m, [[bx - w, by], [tx - 0.5, ty], [tx + 0.5, ty], [bx + w, by], [bx, by + 1.5]]);
    for (let y = 0; y < 22; y++) for (let x = 0; x < 16; x++) if (m[y][x]) { const cxm = bx + (tx - bx) * (by - y) / (by - ty), k = x - cxm; L.set(x, y, k < -0.9 ? 'F' : k < 0.6 ? 'f' : y > by - 3 ? 'b' : 'B'); }
    stamp(c, L, 'u'); };
  spike(12, 18, 13.5, 8, 2.2); spike(3.5, 18, 2.5, 9, 2.0); spike(8, 18.5, 7.5, 1.5, 3.2); spike(5.5, 19, 4.5, 13, 1.4); spike(11, 19, 12, 14, 1.3);
  put(c, f ? [[7, 5, '6'], [2, 11, '6'], [13, 11, 'F']] : [[7, 8, '6'], [6, 9, '6'], [13, 10, '6'], [3, 12, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ the First Bell, 40x48. state 0/1 = rimed with the ember core pulsing, 2/3 = relit
function bell(state) {
  const lit = state >= 2, f = state & 1, c = new Cv(40, 48), cx = 19.5;
  ell(c, 20, 44, 18, 2.6, 'u');
  const hw = y => y < 9 ? 0 : y < 15 ? 7 + (y - 9) * 0.75 : y < 33 ? 11.5 + (y - 15) * 0.1 : y < 41 ? 13.3 + ((y - 33) / 8) ** 1.5 * 5 : 18.3;
  const L = new Cv(40, 48);
  for (let y = 9; y <= 43; y++) { const w = y <= 41 ? hw(y) : hw(41) - (y - 41) * 2.2;
    for (let x = 0; x < 40; x++) { const nx = (x - cx) / w; if (Math.abs(nx) > 1) continue;
      let k = nx < -0.82 ? 'y' : nx < -0.52 ? 'Y' : nx < -0.34 ? 'L' : nx < 0.3 ? 'Y' : nx < 0.72 ? 'y' : 'z';
      if (y === 17 || y === 31 || y === 37) k = k === 'L' ? 'Y' : k === 'Y' ? 'y' : 'z';                          // moulding bands
      if (y >= 42) k = nx < 0.2 ? 'y' : 'z';
      L.set(x, y, k); } }
  // seven studs on the sound-bow, one for each bell
  for (let i = 0; i < 7; i++) { const x = Math.round(cx - 12 + i * 4); L.set(x, 34, lit ? '6' : 'L'); L.set(x, 35, 'y'); }
  // crown: two bronze loops and a yoke
  put(L, [[15, 2, 'yYYYYYYYYy'], [14, 3, 'yYzzzzzzzzyz'], [14, 4, 'yY.yYYYy..yz'], [14, 5, 'yY.yY.yy..yz'], [14, 6, 'yY.yY.yy..yz'], [14, 7, 'yYYYYYYyyyyz'], [13, 8, 'yLYYYYYYyyyyzz']]);
  // the ember core seen through the bronze: a hot oval that breathes
  const cr = lit ? (f ? 7.2 : 6.4) : (f ? 5.2 : 4.4);
  for (let y = 12; y <= 32; y++) for (let x = 6; x < 34; x++) { if (L.get(x, y) === '.') continue; const d = Math.hypot((x - cx) / 1.0, (y - 23.5) / 1.25);
    if (d < cr * 0.42) L.set(x, y, '6'); else if (d < cr * 0.72) L.set(x, y, 'L'); else if (d < cr) L.set(x, y, lit ? 'L' : 'o'); else if (d < cr + 1.2 && !lit) L.set(x, y, 'E'); }
  if (!lit) {
    // frost sheet: everything but the core window and a ragged lower edge
    for (let y = 2; y <= 43; y++) for (let x = 0; x < 40; x++) { const k = L.get(x, y); if (k === '.') continue;
      const d = Math.hypot((x - cx) / 1.0, (y - 23.5) / 1.25); if (d < cr + 2.4) { if (d >= cr + 1.2) L.set(x, y, 'B'); continue; }
      const edge = 38 + Math.round(Math.sin(x * 1.1) * 1.6 + rnd(x, 0, 9) * 2.2);
      if (y > edge) continue;
      if (y > edge - 1) { L.set(x, y, 'B'); continue; }
      const nx = (x - cx) / Math.max(1, hw(Math.max(9, Math.min(41, y)))) ;
      L.set(x, y, k === 'z' ? 'b' : nx > 0.45 ? 'B' : nx < -0.3 && nx > -0.62 ? 'F' : (rnd(x, y, 12) < 0.1 ? 'F' : 'f')); }
    // icicles off the lip
    put(L, [[4, 43, 'F'], [4, 44, 'f'], [9, 44, 'F'], [9, 45, 'B'], [30, 44, 'f'], [30, 45, 'B'], [35, 43, 'F']]);
  }
  stamp(c, L, lit ? 'z' : 'u');
  // light under the mouth
  if (lit) put(c, [[7, 45, 'oYYLLLLLLLLLLLLLLLLLLLYYo'], [11, 46, 'oYYYLLLLLLLYYYYYo'], [3, 20, f ? 'L' : '.'], [36, 16, f ? '.' : 'L'], [1, 30, f ? '.' : 'Y'], [38, 28, f ? 'Y' : '.'], [8, 6, f ? 'Y' : 'L'], [31, 5, f ? 'L' : 'Y'], [19, 0, f ? 'L' : '.']]);
  else put(c, [[13, 45, f ? 'roooooooooooor' : '.rooooooooor.'], [16, 46, f ? 'rrrrrrr' : '.rrrrr.']]);
  return c.grid();
}

// ------------------------------------------------------------------ Odile kneeling with her dented gold lantern, 24x24
const O_HEAD = P(`
  ....nnnn....
  ..nnRooRnn..
  .nRRooRRRRn.
  nRRoRRRRRRrn
  nRRRRRRRRRrn
  nRrRRRrRRrrn
  nrS6kSS6ksrn
  nrskkSskkdrn
  .nsSsddssdrn
  ..nnddddnnRn`);
const O_HEAD_DOWN = P(`
  ....nnnn....
  ..nnRooRnn..
  .nRRooRRRRn.
  nRRoRRRRRRrn
  nRRRRRRRRRrn
  nRrRRRrRRrrn
  nrSSSSSSSsrn
  nrsnnSsnndrn
  .nsSsddssdrn
  ..nnddddnnRn`);
const O_BODY = P(`
  ...ubBYbbYbunRn.
  ..ubBbBbbbbUurn.
  ..uBBbBbbbbUunRn
  ..uBBuubbuuUUuYn
  ..ubBsu..usUUun.
  .ubBbSu..usbUUu.
  .uBb12u..u21bUu.
  .u1222211222221u
  ..u1221uu12211u.
  ...uuuu..uuuu...`);
const LAN_LIT = [P(`
  .zzz.
  zYLYz
  z6LLz
  zLYzz
  zyYyz
  .zzz.`), P(`
  .zzz.
  zYLYz
  zL6Lz
  zLYzz
  zyYyz
  .zzz.`)];
const LAN_DARK = P(`
  .zzz.
  zy2yz
  z122z
  z21zz
  zyyyz
  .zzz.`);
function odile(mode) {       // 0,1 = idle (head bowed over the flame, bob), 2 = dark (lantern out, head up)
  const c = new Cv(24, 24);
  ell(c, 12, 22, 8, 1.6, 'u');
  c.put(O_BODY, 4, 12);
  if (mode < 2) { c.put(LAN_LIT[mode], 9, 16); put(c, mode ? [[8, 15, 'Y'], [14, 18, 'L'], [11, 14, 'L']] : [[14, 15, 'Y'], [8, 18, 'L']]); }
  else c.put(LAN_DARK, 9, 16);
  c.put(mode < 2 ? O_HEAD_DOWN : O_HEAD, 6, mode === 0 ? 3 : mode === 1 ? 4 : 2);
  return c.grid();
}

// ------------------------------------------------------------------ stair down, 32x32: kerbed on three sides, open at the bottom; steps narrow into the dark, an ember far below
function stair() {
  const c = new Cv(32, 32);
  // kerb on the top, left and right
  for (let y = 2; y <= 29; y++) for (let x = 1; x <= 30; x++) { const e = Math.min(x - 1, y - 2, 30 - x); if (e > 2) continue;
    c.set(x, y, e === 0 ? ((x === 1 || y === 2) ? '2' : '1') : e === 1 ? ((y - 2 === 1 || x - 1 === 1) ? 'V' : 'N') : (x === 28 ? 'N' : '2')); }
  for (let x = 1; x <= 30; x++) if (rnd(x, 3, 5) < 0.75) c.set(x, 2, rnd(x, 4, 5) < 0.5 ? 'F' : 'f');
  put(c, [[1, 3, 'F'], [30, 3, 'f'], [1, 4, 'f'], [8, 3, 'F'], [20, 3, 'Ff'], [1, 29, '1NV'], [28, 29, 'N21'], [1, 30, '111'], [28, 30, '111']]);
  // the well
  for (let y = 5; y <= 29; y++) for (let x = 4; x <= 27; x++) c.set(x, y, '0');
  // steps: the nearest (bottom) is widest and brightest; each one down is narrower and darker
  const steps = [['4', '3', '2'], ['3', '2', '1'], ['3', '2', '1'], ['2', '1', 'u'], ['2', '1', 'u'], ['1', 'u', '0'], ['u', 'u', '0']];
  steps.forEach(([lip, tread, riser], i) => { const y = 27 - i * 3, x0 = 4 + i, x1 = 27 - i;
    for (let x = x0; x <= x1; x++) { c.set(x, y, lip); c.set(x, y + 1, tread); c.set(x, y + 2, i === 0 ? tread : riser); }
    c.set(x0, y, tread); c.set(x1, y + 1, riser); });
  put(c, [[15, 5, 'rr'], [14, 6, 'roor'], [15, 7, 'rr']]);
  return c.grid();
}

export const PROPS = {
  c6_rib_arch: prop(48, 56, 24, 54, null, { idle: still(ribArch()) }),
  c6_rib: prop(24, 44, 7, 42, [-5, -5, 10, 5], { idle: still(rib()) }),
  c6_column: prop(16, 30, 8, 28, [-6, -6, 12, 6], { idle: still(column()) }),
  c6_lamp: prop(16, 44, 8, 41, [-3, -4, 6, 4], { idle: still(LAMP_DEAD), lit: anim(300, [lampLit(0), lampLit(1)]) }),
  c6_rode: prop(32, 64, 16, 61, [-11, -9, 22, 9], { idle: anim(700, [rode(0), rode(1)]) }),
  c6_anchor_stone: prop(24, 20, 12, 18, [-10, -7, 20, 7], { idle: still(anchorStones()) }),
  c6_frost: prop(16, 22, 8, 20, [-6, -5, 12, 5], { idle: anim(500, [frost(0), frost(1)]) }),
  c6_bell: prop(40, 48, 20, 45, [-17, -9, 34, 9], { idle: anim(650, [bell(0), bell(1)]), lit: anim(400, [bell(2), bell(3)]) }),
  c6_odile_kneel: prop(24, 24, 12, 22, [-7, -5, 14, 5], { idle: anim(520, [odile(0), odile(1)]), dark: still(odile(2)) }),
  c6_stair: prop(32, 32, 16, 30, null, { idle: still(stair()) }),
};
