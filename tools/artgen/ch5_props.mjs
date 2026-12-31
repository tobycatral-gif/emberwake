// Chapter 5 props (The Becalmed Fleet). Outlines: n (wood, rope, sailcloth), 0 (iron), z (bronze), h (violet glass). Contact shadow: 3.
// Wood w W M t, rust sail n r R, iron 1 2 3 4, bronze z y Y L, violet i I j, frost F f on top edges.
import { Cv, P, PW, ell, ball, stamp, anim, still, rnd, mod, prop, put, seg, limb, tone, poly, icicle, star, rime } from './c45lib.mjs';
const SH = '3';
const woodU = u => u < -0.5 ? 't' : u < 0.15 ? 'M' : u < 0.7 ? 'W' : 'w';
const bronzeU = u => u < -0.8 ? 'y' : u < -0.25 ? 'Y' : u < 0.4 ? 'y' : 'z';
const bez = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];

// ------------------------------------------------------------------ c5_bell 32x40: Farewell, the Second Bell. A tall ship's bell hung in a deck belfry, lanyard slack.
function bell(f) {
  const c = new Cv(32, 40), Wd = new Cv(32, 40), Bl = new Cv(32, 40);
  ell(c, 15.5, 37.5, 14, 1.7, SH);
  // belfry: foot plank, two posts, braces, a cambered head beam
  Wd.rect(2, 34, 28, 3, 'W'); Wd.rect(2, 34, 28, 1, 'M');
  for (const px of [4, 25]) { Wd.rect(px, 7, 3, 27, 'W'); Wd.rect(px, 7, 1, 27, 'M'); Wd.rect(px + 2, 7, 1, 27, 'w'); }
  seg(Wd, 7, 13, 11, 8, 2, 'W'); seg(Wd, 24, 13, 20, 8, 2, 'w');
  for (let x = 1; x <= 30; x++) { const y = 5 - Math.round(1.4 * Math.sin((x - 1) / 29 * Math.PI)); Wd.set(x, y, 't'); Wd.set(x, y + 1, 'M'); Wd.set(x, y + 2, 'W'); Wd.set(x, y + 3, 'w'); }
  rime(Wd, 1, 30, 3, 0.7);
  stamp(c, Wd, 'n');
  // staple and crown
  put(c, [[15, 8, '00'], [14, 9, '0330'], [14, 10, '0220']]);
  put(Bl, [[14, 11, 'yYyz'], [13, 12, 'yYYyyz']]);
  const cx = 15.5;
  for (let y = 13; y <= 28; y++) { const t = (y - 13) / 15, hw = 3.4 + 2.4 * Math.sin(Math.min(t / 0.5, 1) * Math.PI / 2) + (t > 0.66 ? ((t - 0.66) / 0.34) ** 1.5 * 2.8 : 0);
    for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) { const u = (x - cx) / hw; let col = bronzeU(u);
      if (u > -0.6 && u < -0.36 && y > 14 && y < 26) col = 'L';
      if (y === 16 || y === 25) col = 'z';
      if ((y === 17 || y === 26) && col !== 'L') col = u < -0.2 ? 'L' : u < 0.4 ? 'Y' : 'y';
      Bl.set(x, y, col); } }
  // an engraved wave line round the waist
  for (let x = 11; x <= 20; x++) if (Bl.get(x, 21) !== '.') Bl.set(x, 21 + (mod(x, 4) < 2 ? 0 : -1), 'z');
  rime(Bl, 11, 20, 6, 0.9, 2);
  stamp(c, Bl, 'z');
  // clapper and slack lanyard with a knot
  put(c, [[15, 29, '0220'].slice(0, 3), [14, 29, '0320'], [15, 30, 'nn'], [15, 30, 't'], [15, 31, 't'], [16, 32, 't'], [16, 33, 'T'], [15, 33, 'n'], [17, 33, 'n']]);
  put(c, [[14, 30, 'n'], [16, 30, 'n'], [14, 31, 'n'], [16, 31, 'n'], [15, 32, 'n'], [17, 32, 'n']]);
  // a mourning ribbon tied to the right post, hanging limp
  put(c, [[27, 11, 'hh'], [26, 12, 'hIIh'], [27, 13, 'hIjh'], [27, 14, 'hIih'], [28, 15, 'hIh'], [28, 16, 'hIh'], [28, 17, 'hih'], [28, 18, 'hIh'], [29, 19, 'hh'], [29, 15, 'ih'], [30, 16, 'h']]);
  icicle(c, 9, 9, 2); icicle(c, 21, 9, 3); icicle(c, 2, 9, 2);
  if (f) star(c, 12, 15, 'F', '6'); else put(c, [[12, 15, 'F']]);
  return c.grid();
}

// ------------------------------------------------------------------ c5_bell_frame 48x44: a tally rack with seven hooks. Six hold small bells; the seventh is bare.
function miniBell(L, cx, y0, w, h) {
  const hw0 = 0.5, hw1 = (w - 1) / 2;
  for (let i = 0; i < h; i++) { const t = i / (h - 1), hw = i === 0 ? hw0 : Math.min(hw1, hw0 + (hw1 - hw0) * Math.min(1, t * 1.6) - (i < h - 1 && t > 0.3 ? 0.5 : 0));
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) { const u = hw ? (x - cx) / (hw + 0.01) : 0; L.set(x, y0 + i, i === 0 ? 'F' : u < -0.4 ? 'L' : u < 0.35 ? 'Y' : 'y'); } }
  for (let x = Math.round(cx - hw1); x <= Math.round(cx + hw1); x++) L.set(x, y0 + h - 1, x < cx ? 'Y' : x > cx + 1 ? 'z' : 'y');
}
function bellFrame(f) {
  const c = new Cv(48, 44), Wd = new Cv(48, 44), Bs = new Cv(48, 44);
  for (let x = 1; x < 47; x++) c.set(x, 42, SH); for (let x = 5; x < 43; x++) c.set(x, 43, SH);
  // trestle legs, stretcher, head beam
  for (const x0 of [2, 43]) { Wd.rect(x0, 9, 3, 31, 'W'); Wd.rect(x0, 9, 1, 31, 'M'); Wd.rect(x0 + 2, 9, 1, 31, 'w'); Wd.rect(x0 - 1, 39, 5, 2, 'W'); Wd.rect(x0 - 1, 39, 5, 1, 'M'); }
  seg(Wd, 5, 16, 9, 9, 2, 'W'); seg(Wd, 42, 16, 38, 9, 2, 'w');
  Wd.rect(4, 32, 40, 2, 'W'); Wd.rect(4, 32, 40, 1, 'M');
  Wd.rect(1, 5, 46, 4, 'M'); Wd.rect(1, 5, 46, 1, 't'); Wd.rect(1, 8, 46, 1, 'W'); Wd.rect(1, 5, 1, 4, 'W'); Wd.rect(46, 5, 1, 4, 'w');
  rime(Wd, 1, 46, 8, 0.75);
  stamp(c, Wd, 'n');
  // seven iron hooks; a tally notch cut in the beam over each
  const xs = [9, 16, 22, 27, 31, 35, 39], sizes = [[5, 11], [5, 9], [3, 8], [3, 7], [3, 6], [3, 5]];
  xs.forEach((x, i) => { put(c, [[x, 7, 'n'], [x, 9, '3'], [x, 10, '2']]); if (i < 6) c.set(x + 1, 11, '0'); });
  sizes.forEach(([w, h], i) => miniBell(Bs, xs[i], 11, w, h));
  stamp(c, Bs, 'z');
  sizes.forEach(([w, h], i) => { c.set(xs[i], 11 + h, '2'); c.set(xs[i], 12 + h, '0'); });           // clappers
  // the seventh hook: empty, worn bright, with a pale ring on the wood where a bell hung for years
  put(c, [[39, 11, '3'], [38, 12, '3'], [38, 13, '34'], [40, 10, '0'], [37, 12, '0'], [37, 13, '0'], [38, 14, '00'], [40, 12, '0'], [40, 13, '0']]);
  if (f) { star(c, 39, 18, 'L', '6'); put(c, [[36, 21, 'L'], [41, 16, 'L']]); } else put(c, [[39, 18, 'L'], [39, 21, 'Y']]);
  // name tags hanging under each hook position on the stretcher
  xs.forEach((x, i) => { put(c, [[x - 1, 34, 'nnn'], [x - 1, 35, i === 6 ? 'n6n' : 'nTn'], [x - 1, 36, 'nnn']]); });
  icicle(c, 9, 10, 2); icicle(c, 27, 10, 2); icicle(c, 39, 10, 3); icicle(c, 2, 10, 2);
  return c.grid();
}

// ------------------------------------------------------------------ c5_anchor 32x40: a dropped anchor bitten into the deck, chain running up out of sight (boss arena)
function anchor() {
  const c = new Cv(32, 40), Ir = new Cv(32, 40), Ch = new Cv(32, 40), Sp = new Cv(32, 40);
  ell(c, 15.5, 37.5, 13, 1.7, SH);
  // splintered planks round the crown
  put(Sp, [[8, 34, '4D'], [9, 33, '4'], [7, 35, 'D43'], [20, 33, '4'], [20, 34, 'D4'], [21, 35, '4D3'], [13, 35, '4'], [17, 36, 'D4'], [11, 36, '34']]);
  stamp(c, Sp, '2');
  // chain from the ring up to the top-right corner
  for (let i = 0; i < 6; i++) { const x = 17 + i * 2.2, y = 4 - i * 1.0; if (i % 2 === 0) put(Ch, [[Math.round(x), Math.round(y) - 1, '33'], [Math.round(x) - 1, Math.round(y), '3..2'], [Math.round(x), Math.round(y) + 1, '22']]); else put(Ch, [[Math.round(x), Math.round(y), '32']]); }
  stamp(c, Ch, '0');
  // ring, shank, stock
  put(Ir, [[14, 3, '333'], [13, 4, '3...2'], [13, 5, '3...2'], [13, 6, '3...2'], [14, 7, '322']]);
  for (let y = 8; y <= 33; y++) { Ir.set(14, y, '3'); Ir.set(15, y, y % 7 === 3 ? '4' : '3'); Ir.set(16, y, '2'); Ir.set(17, y, '1'); }
  Ir.rect(5, 10, 22, 3, '2'); Ir.rect(5, 10, 22, 1, '4'); Ir.rect(5, 12, 22, 1, '1'); put(Ir, [[4, 9, '33'], [4, 10, '43'], [4, 11, '32'], [4, 12, '22'], [4, 13, '21'], [26, 9, '32'], [26, 10, '32'], [26, 11, '22'], [26, 12, '21'], [26, 13, '11']]);
  // arms and flukes
  for (const s of [-1, 1]) { let prev = [15.5, 33]; for (let i = 1; i <= 10; i++) { const p = bez([15.5, 33], [15.5 + s * 10, 35], [15.5 + s * 11.5, 25], i / 10); limb(Ir, prev[0], prev[1], p[0], p[1], 1.7, 1.5, (x, y, t, lit) => lit > 0.3 ? '1' : lit < -0.3 ? '3' : '2'); prev = p; }
    poly(Ir, [[15.5 + s * 11.5, 21], [15.5 + s * 14.5, 27], [15.5 + s * 8.5, 28]], (x, y) => (s < 0 ? (x < 4 ? '3' : '2') : (x > 27 ? '1' : '2'))); }
  rime(Ir, 5, 26, 4, 0.7); put(Ir, [[3, 22, 'F'], [27, 22, 'F'], [14, 3, 'F']]);
  stamp(c, Ir, '0');
  icicle(c, 8, 14, 3); icicle(c, 22, 14, 2); icicle(c, 12, 14, 2);
  return c.grid();
}
// ------------------------------------------------------------------ c5_chain 16x12: one span of taut anchor chain lying across the deck (tiles left-right; phase-2 barrier)
const CHAIN = PW(16, `
  ................
  ................
  .0000....0000...
  0F3F3000033F3000
  03..03223..03223
  03..02112..02112
  0222200002222000
  .0000....0000...
  ................
  .33333..33333...
  ................
  ................`);

// ------------------------------------------------------------------ c5_mast 48x64: a mast with its yard cockbilled and a rust sail hanging dead slack
function mast(f) {
  const c = new Cv(48, 64), Rp = new Cv(48, 64), Ms = new Cv(48, 64), Yd = new Cv(48, 64), Sl = new Cv(48, 64);
  ell(c, 23.5, 61, 8, 1.8, SH);
  const yardY = x => 7 + Math.round((x - 3) / 41 * 3);
  // slack braces from the yardarms to the mast foot
  for (const [x0, y0, x1, y1] of [[3, 9, 21, 52], [44, 12, 26, 52]]) for (let i = 0; i <= 44; i++) { const t = i / 44; Rp.set(Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + 5 * Math.sin(t * Math.PI)), i % 3 === 0 ? 'W' : 't'); }
  stamp(c, Rp, null);
  for (let y = 1; y <= 60; y++) for (let x = 22; x <= 25; x++) { let col = ['t', 'M', 'W', 'w'][x - 22]; if (y === 44 || y === 54 || y === 4) col = ['4', '3', '2', '1'][x - 22]; if (rnd(x, y, 5) < 0.03) col = 'W'; Ms.set(x, y, col); }
  put(Ms, [[20, 57, 'WMMMMWww'], [19, 58, 'WMMMMMMWww'], [19, 59, 'WWWWWWWwww'], [21, 0, 'tMMWw'], [22, 0, 'F'], [23, 0, 'F']]);
  stamp(c, Ms, 'n');
  for (let x = 3; x <= 44; x++) { const y = yardY(x); Yd.set(x, y, rnd(x, 1, 3) < 0.65 ? 'F' : 't'); Yd.set(x, y + 1, 'M'); Yd.set(x, y + 2, 'W'); }
  // the sail: hangs in heavy vertical folds, hem ragged, one patch, one hole
  for (let x = 6; x <= 41; x++) { const u = (x - 6) / 35, top = yardY(x) + 3, hem = 33 + Math.round(4.5 * Math.sin(u * Math.PI) + 1.5 * Math.sin(x * 1.1) + (rnd(x, 2, 2) < 0.3 ? 1 : 0)) + (f && x % 7 === 3 ? 1 : 0);
    for (let y = top; y <= hem; y++) { const v = (y - top) / (hem - top), fold = Math.sin(x * 0.62 + 0.5 * Math.sin(y * 0.2) + 0.4);
      let col = fold > 0.55 ? 'R' : fold < -0.6 ? 'n' : 'r';
      if (y === top) col = 'n';
      if (hem - y < 1) col = 'n';
      Sl.set(x, y, col); } }
  // patch and hole
  for (let y = 18; y <= 22; y++) for (let x = 29; x <= 34; x++) Sl.set(x, y, (y === 18 || y === 22 || x === 29 || x === 34) ? (((x + y) % 2) ? 'n' : 'd') : 'd');
  for (const [x, y] of [[13, 26], [14, 26], [13, 27], [14, 27], [14, 28], [15, 27]]) Sl.clr(x, y);
  stamp(c, Sl, 'n');
  stamp(c, Yd, 'n');
  // lashings on the yard, frost dusting the top folds, icicles off the hem
  for (let x = 7; x <= 41; x += 5) { c.set(x, yardY(x) + 2, 'T'); c.set(x, yardY(x) + 3, 't'); }
  for (let x = 6; x <= 41; x++) if (rnd(x, 9, 9) < 0.3) c.set(x, yardY(x) + 4, 'F');
  icicle(c, 10, 37, 2); icicle(c, 20, 40, 3); icicle(c, 31, 40, 2); icicle(c, 38, 37, 2);
  return c.grid();
}

// ------------------------------------------------------------------ c5_net_rack 32x28: nets hung to dry on a pole, glass floats, one stiff fish
function netRack() {
  const c = new Cv(32, 28), Wd = new Cv(32, 28), Nt = new Cv(32, 28);
  for (let x = 1; x < 31; x++) c.set(x, 26, SH); for (let x = 4; x < 28; x++) c.set(x, 27, SH);
  for (const px of [2, 28]) { Wd.rect(px, 3, 2, 23, 'W'); Wd.rect(px, 3, 1, 23, 'M'); Wd.rect(px - 1, 24, 4, 2, 'W'); Wd.rect(px - 1, 24, 4, 1, 'M'); }
  Wd.rect(0, 2, 32, 2, 'M'); Wd.rect(0, 2, 32, 1, 't'); rime(Wd, 0, 31, 2, 0.6);
  stamp(c, Wd, 'n');
  // mesh: diamond net with a scalloped hem
  for (let x = 4; x <= 27; x++) { const hem = 18 + Math.round(2.2 * Math.abs(Math.sin((x - 4) / 23 * Math.PI * 2.5)));
    for (let y = 4; y <= hem; y++) { const a = mod(x + y, 6), b = mod(x - y, 6); if (a === 0 && b === 0) Nt.set(x, y, '6'); else if (a === 0 || b === 0) Nt.set(x, y, '5'); else if (y === 4 || y === hem) Nt.set(x, y, '4'); else Nt.set(x, y, ((a === 1 || b === 1) ? '2' : '3')); } }
  for (let y = 0; y < 28; y++) for (let x = 0; x < 32; x++) { const k = Nt.get(x, y); if (k !== '.') c.set(x, y, k); }
  // darker deck showing through reads badly on pale planks, so back the mesh with a thin shadow weave
  // floats along the hem and a fish hung by the tail
  for (const [x, y] of [[6, 20], [15, 21], [24, 20]]) put(c, [[x, y - 1, 'hh'], [x - 1, y, 'hIjh'], [x - 1, y + 1, 'hiIh'], [x, y + 2, 'hh']]);
  put(c, [[19, 6, '2.2'], [19, 7, '242'], [19, 8, '2452'], [19, 9, '2455'], [19, 10, '2452'].slice(0, 4), [19, 11, '2402'], [20, 12, '22']]);
  put(c, [[22, 9, '2'], [22, 10, '2']]);
  return c.grid();
}

// ------------------------------------------------------------------ small hand-drawn pieces
const FISH_CRATE = PW(16, `
  ................
  ....2......22...
  .nn242nnnn2452n.
  n4455542F445554n
  n5045444F5540 4n
  n44F4455444F444n
  nnnnnnnnnnnnnnnn
  nTtttttttttttttn
  ntMMMMMMMMMMMMWn
  ntMiIIIIIIIIiMWn
  ntMMMMMMMMMMMMWn
  nMMWWWWWWWWWWMwn
  nMWWWWWWWWWWWWwn
  .nnnnnnnnnnnnnn.
  .33333333333333.
  ...3333333333...
  ................
  ................`.replace('0 4', '044'));
// ------------------------------------------------------------------ c5_capstan 24x24: a capstan with its bars shipped and a few turns of frozen rope
function capstan() {
  const c = new Cv(24, 24), Br = new Cv(24, 24), Dr = new Cv(24, 24), Bs = new Cv(24, 24);
  ell(c, 11.5, 21.5, 10, 1.6, SH);
  ell(Bs, 11.5, 19, 8, 2.4, (x, y, nx, ny) => ny < -0.2 ? '3' : nx > 0.4 ? '1' : '2'); stamp(c, Bs, '0');
  // bars behind the head
  Br.rect(0, 5, 7, 2, 'W'); Br.rect(0, 5, 7, 1, 'M'); Br.rect(17, 5, 7, 2, 'W'); Br.rect(17, 5, 7, 1, 'M'); Br.set(0, 5, 't'); Br.set(23, 6, 'w');
  stamp(c, Br, 'n');
  for (let y = 6; y <= 18; y++) { const waist = 1.4 * Math.sin((y - 6) / 12 * Math.PI), hw = 5.6 - waist + (y > 16 ? 1 : 0);
    for (let x = Math.ceil(11.5 - hw); x <= Math.floor(11.5 + hw); x++) { const u = (x - 11.5) / hw; let col = woodU(u);
      if (y >= 10 && y <= 14) col = (y % 2 === 0) ? (u < -0.3 ? 'T' : u < 0.5 ? 't' : 'M') : (u < 0.5 ? 'M' : 'W');           // rope turns
      if (mod(x, 3) === 0 && (y < 10 || y > 14)) col = col === 't' ? 'M' : col === 'M' ? 'W' : 'w';                            // whelps
      Dr.set(x, y, col); } }
  ell(Dr, 11.5, 5.5, 7.2, 2.8, (x, y, nx, ny) => ny < -0.25 ? 't' : nx > 0.5 ? 'W' : 'M');
  put(Dr, [[8, 5, 'nn'], [14, 5, 'nn'], [11, 6, 'nn'], [10, 4, 'FF'], [7, 4, 'F'], [14, 4, 'F']]);
  stamp(c, Dr, 'n');
  // the bar toward the viewer, and the rope's frozen tail
  put(c, [[17, 14, 'nn'], [18, 15, 'ntn'], [19, 16, 'ntn'], [19, 17, 'nFn'], [20, 18, 'nfn'], [20, 19, 'nn']]);
  return c.grid();
}
// ------------------------------------------------------------------ c5_fog_lamp 16x36: an iron lamp post burning a cold violet fog-light (2 frames)
function fogLamp(f) {
  const c = new Cv(16, 36), Ir = new Cv(16, 36);
  ell(c, 7.5, 33.5, 5, 1.3, SH);
  Ir.rect(7, 13, 2, 20, '2'); Ir.rect(7, 13, 1, 20, '3'); Ir.rect(5, 31, 6, 2, '2'); Ir.rect(5, 31, 5, 1, '3'); Ir.rect(6, 22, 4, 1, '3');
  Ir.rect(4, 11, 8, 2, '2'); Ir.rect(4, 11, 7, 1, '4');
  Ir.rect(5, 2, 6, 2, '2'); Ir.rect(5, 2, 5, 1, '3'); put(Ir, [[7, 0, '33'], [7, 1, '32'], [4, 3, '3'], [11, 3, '1']]);
  Ir.rect(4, 4, 1, 7, '3'); Ir.rect(11, 4, 1, 7, '1');
  stamp(c, Ir, '0');
  // the glass and its light
  const G = f ? ['iIjjIi', 'IjjjjI', 'Ij66jI', 'Ijj6jI', 'IjjjjI', 'iIjjIi', 'iIIIIi'] : ['iiIIii', 'iIjjIi', 'Ijj6jI', 'IjjjjI', 'iIjjIi', 'iIIIIi', 'iiIIii'];
  G.forEach((r, j) => put(c, [[5, 4 + j, r]]));
  put(c, [[4, 1, 'FF'], [10, 1, 'F'], [5, 1, 'f']]); icicle(c, 4, 13, 2); icicle(c, 11, 13, 3);
  if (f) put(c, [[2, 6, 'I'], [13, 8, 'I'], [8, 14, 'j']]); else put(c, [[2, 8, 'i'], [13, 6, 'i']]);
  return c.grid();
}
// ------------------------------------------------------------------ c5_dinghy 48x24: a ship's boat turned keel-up on the deck
function dinghy() {
  const c = new Cv(48, 24), Hl = new Cv(48, 24);
  ell(c, 23.5, 21.5, 22, 1.8, SH);
  const base = 20;
  for (let x = 3; x <= 45; x++) { const t = (x - 3) / 42, h = t < 0.08 ? 10 + t / 0.08 * 3 : 13 * Math.pow(Math.max(0, 1 - Math.pow((t - 0.08) / 0.92, 2.4)), 0.75);
    if (h < 1) continue; const top = Math.round(base - h);
    for (let y = top; y <= base; y++) { const v = (y - top) / Math.max(1, base - top);                    // 0 keel (top) .. 1 gunwale (on the deck)
      let col = v < 0.3 ? 't' : v < 0.62 ? 'M' : v < 0.9 ? 'W' : 'w';
      if (y === top) col = 'T';                                                                             // keel catches the light
      else if (y === top + 1 && h > 4) col = 'M';
      if (h > 5 && (Math.abs(v - 0.36) < 0.05 || Math.abs(v - 0.66) < 0.05)) col = v < 0.5 ? 'W' : 'w';      // strake seams follow the hull
      Hl.set(x, y, col); } }
  // copper rivets along the middle strake, a painted violet sheer line near the gunwale, rudder irons on the transom
  for (let x = 7; x <= 38; x += 4) if (Hl.get(x, 14) !== '.') Hl.set(x, 14, 'y');
  for (let x = 4; x <= 40; x++) if (Hl.get(x, 19) !== '.' && Hl.get(x, 20) !== '.') Hl.set(x, 19, x % 6 === 0 ? 'w' : 'i');
  put(Hl, [[3, 11, '2'], [3, 16, '2']]);
  rime(Hl, 5, 34, 6, 0.8, 2);
  stamp(c, Hl, 'n');
  put(c, [[14, 21, 'F'], [15, 22, 'f'], [30, 21, 'F'], [30, 22, 'f']]);
  return c.grid();
}

export const PROPS = {
  c5_bell: prop(32, 40, 16, 38, [-14, -5, 28, 5], { idle: anim(600, [bell(0), bell(1)]) }),
  c5_bell_frame: prop(48, 44, 24, 42, [-22, -5, 44, 5], { idle: anim(500, [bellFrame(0), bellFrame(1)]) }),
  c5_anchor: prop(32, 40, 16, 38, [-11, -6, 22, 6], { idle: still(anchor()) }),
  c5_chain: prop(16, 12, 8, 10, [-8, -5, 16, 5], { idle: still(CHAIN) }),
  c5_mast: prop(48, 64, 24, 62, [-4, -5, 8, 5], { idle: anim(900, [mast(0), mast(1)]) }),
  c5_net_rack: prop(32, 28, 16, 26, [-15, -4, 30, 4], { idle: still(netRack()) }),
  c5_dinghy: prop(48, 24, 24, 22, [-21, -9, 42, 9], { idle: still(dinghy()) }),
  c5_capstan: prop(24, 24, 12, 22, [-8, -6, 16, 6], { idle: still(capstan()) }),
  c5_fish_crate: prop(16, 18, 8, 14, [-7, -7, 14, 7], { idle: still(FISH_CRATE) }),
  c5_fog_lamp: prop(16, 36, 8, 34, [-3, -4, 6, 4], { idle: anim(450, [fogLamp(0), fogLamp(1)]) }),
};
