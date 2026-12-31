// Kes Marlow. Source for src/art/hero.js (run tools/artgen/build.mjs).
// 24x24 cell, feet on row 21 (anchor 12,22). Head 12x10, body 7 rows, legs 5 rows.
// Kes's right hand (viewer's left when facing down) holds the hooked lamplighter's pole, the off hand holds the lantern.
import { P, Cv as Base, anim } from './lib.mjs';
// Poses are drawn in the old 24x24 coordinates on a larger 40x36 cell, so poles, packs and lunges may reach outside the body box.
const OX = 8, OY = 10, CW = 40, CH = 36;
class Cv extends Base { constructor() { super(CW, CH); } set(x, y, c) { return super.set(Math.round(x) + OX, Math.round(y) + OY, c); } get(x, y) { return super.get(x + OX, y + OY); } clr(x, y) { return super.clr(x + OX, y + OY); } }

// ------------------------------------------------------------------ shared bits
const DARK = new Set(['k', 'n', 'z', '1', '0', '.', 'u']);
// 2px-thick sleeve from shoulder to wrist (top-left brush coords) and a 2x2 fist at the wrist.
function limb(cv, sx, sy, hx, hy, fill = 'C', hi = 'q') {
  const L = new Cv(24, 24), n = Math.max(Math.abs(hx - sx), Math.abs(hy - sy)) || 1;
  for (let i = 0; i <= n; i++) { const x = Math.round(sx + (hx - sx) * i / n), y = Math.round(sy + (hy - sy) * i / n); L.rect(x, y, 2, 2, fill); }
  if (hi) L.set(sx, sy, hi);
  L.rect(hx, hy, 2, 2, 's'); L.set(hx, hy, 'S');
  stamp(cv, L, 'k', 'c');
}
function hand(cv, hx, hy) { cv.rect(hx, hy, 2, 2, 's'); cv.set(hx, hy, 'S'); }
// stamp layer L onto cv with an outline: dark where it falls on empty/dark pixels, soft shade where it falls on lit cloth
function stamp(cv, L, out, soft) {
  for (let y = -OY; y < CH - OY; y++) for (let x = -OX; x < CW - OX; x++) if (L.get(x, y) === '.') {
    if (L.get(x - 1, y) !== '.' || L.get(x + 1, y) !== '.' || L.get(x, y - 1) !== '.' || L.get(x, y + 1) !== '.') {
      const under = cv.get(x, y); cv.set(x, y, (soft && !DARK.has(under)) ? soft : out); } }
  for (let y = -OY; y < CH - OY; y++) for (let x = -OX; x < CW - OX; x++) cv.set(x, y, L.get(x, y));
}
// hooked pole from butt (bx,by) to tip (tx,ty). side = which way the bronze hook curls (+1 / -1)
function pole(cv, bx, by, tx, ty, side = 1) {
  const L = new Cv(24, 24), H = new Cv(24, 24), len = Math.hypot(tx - bx, ty - by) || 1;
  const ux = (tx - bx) / len, uy = (ty - by) / len;
  const dx = Math.abs(ux) > 0.38 ? Math.sign(ux) : 0, dy = Math.abs(uy) > 0.38 ? Math.sign(uy) : 0;
  let px = -dy * side, py = dx * side;
  L.line(bx, by, tx, ty, 't');
  L.set(bx, by, 'M');
  stamp(cv, L, 'n');
  if (dx && dy) {   // diagonal pole: chunky bronze knob with a spur curling back
    H.set(tx, ty, 'Y'); H.set(tx + dx, ty, 'Y'); H.set(tx, ty + dy, 'y'); H.set(tx + dx, ty + dy, 'L');
    H.set(tx + dx + (px > 0 ? 1 : px < 0 ? -1 : 0) * (px === dx ? 1 : 0) + (px !== dx ? px : 0), ty + dy + (py !== dy ? py : 0), 'y');
  } else {          // straight pole: a bar across the tip, then a short drop at its far end, so the gap reads as a hook
    H.set(tx, ty, 'Y'); H.set(tx + dx, ty + dy, 'L'); H.set(tx + dx + px, ty + dy + py, 'Y'); H.set(tx + dx + 2 * px, ty + dy + 2 * py, 'Y'); H.set(tx + 2 * px, ty + 2 * py, 'y');
  }
  stamp(cv, H, 'z');
}
const LANTERN = P(`
  .zzz.
  zyYyz
  z6LYz
  zLLYz
  zyyyz
  .zzz.`);
const LANTERN_BRIGHT = P(`
  .zzz.
  zyYyz
  z66Lz
  z6LLz
  zyyyz
  .zzz.`);

// ------------------------------------------------------------------ facing DOWN
const HEAD_D = P(`
  ....nnnnnn..
  ..nnRooRRon.
  .nRRooRRRRn.
  nRRoRRRRRRrn
  nRRRRRRRRRrn
  nRrRRrRRrRrn
  nrS6kSS6ksrn
  nrskkSskkdrn
  .npSsddsspn.
  ..nnddddnn..`);
const HEAD_D_BLINK = HEAD_D.map((r, i) => i === 6 ? 'nrSSsSSSssrn' : i === 7 ? 'nrsnnSsnndrn' : r);
const HEAD_D_HURT = HEAD_D.map((r, i) => i === 6 ? 'nrSnsSSsnsrn' : i === 7 ? 'nrssnSsnsdrn' : i === 8 ? '.nsSsnnssdn.' : i === 9 ? '..nndnndnn..' : r);
const HEAD_D_DAZED = HEAD_D.map((r, i) => i === 6 ? 'nrSnsSSnssrn' : i === 7 ? 'nrssnSssndrn' : i === 8 ? '.nsSsnnssdn.' : r);
const HEAD_D_DAZED2 = HEAD_D.map((r, i) => i === 6 ? 'nrSsnSSsnsrn' : i === 7 ? 'nrsnsSsnsdrn' : i === 8 ? '.nsSsnnssdn.' : r);
const ROLL_D = P(`
  .nn..........nn.
  nTtn........ntMn
  nMMn........nMwn
  .nn..........nn.`);
const TORSO_D = P(`
  kWCooCWk
  kWCRoCWk
  kWqCCCWk
  kWqCCtMk
  kCCCCMWk
  kwwYYwwk
  kcCccCck`);
const LEGS_D = {
  runL: P(`
    ..1221nWWWn.
    ..1231nMWWn.
    .nWWn.nnnnn.
    .nMWn.......
    .nMWn.......
    .nnnn.......`),
  runR: P(`
    .nWWWn1221..
    .nMWWn1231..
    .nnnnn.nWWn.
    .......nMWn.
    .......nMWn.
    .......nnnn.`),
  air: P(`
    ..12211221..
    ..12311231..
    ..nWWnnWWn..
    ...nnnnMWn..
    .......nnn..`),
  deep: P(`
    122211112221
    1231....1231
    nWWn....nWWn
    nMWWn..nMWWn
    nnnnn..nnnnn`),
  stand: P(`
    ..12211221..
    ..12311231..
    ..nWWnnWWn..
    ..nMWnnMWn..
    ..nnnnnnnn..`),
  stepL: P(`
    ..1221nWWn..
    ..1231nMWn..
    ..nWWnnnnn..
    ..nMWn......
    ..nnnn......`),
  stepR: P(`
    ..nWWn1221..
    ..nMWn1231..
    ..nnnnnWWn..
    ......nMWn..
    ......nnnn..`),
  lunge: P(`
    .122111221..
    .1231.1231..
    nWWn..nWWn..
    nMWn..nMWn..
    nnnn..nnnn..`),
  wide: P(`
    .1221..1221.
    .1231..1231.
    .nWWn..nWWn.
    .nMWn..nMWn.
    .nnnn..nnnn.`),
};
// o: bob, legs, la:[sx,sy,hx,hy] weapon arm, ra: lantern arm, pole:[bx,by,tx,ty,side], poleBehind, head, hx, lantern(bool|'bright'), noLantern
function down(o = {}) {
  const b = o.bob || 0, cv = new Cv(24, 24);
  const la = o.la || [6, 11, 6, 14], ra = o.ra || [16, 11, 17, 13];
  cv.put(ROLL_D, 4, 7 + b);
  if (o.pole && o.poleBehind) pole(cv, ...o.pole);
  cv.put(o.legs || LEGS_D.stand, 6 + (o.legX || 0), 17 + (o.legY || 0));
  if (o.flare) { const f = o.flare; cv.put(P(`kck\nkCk\n.k.`), 5 - f, 14 + b); cv.put(P(`kck\nkck\n.k.`), 16 + f, 14 + b); }
  cv.put(TORSO_D, 8, 10 + b); if (o.under) o.under(cv);
  if (!o.raFront) { limb(cv, ra[0], ra[1] + b, ra[2], ra[3] + b, 'c', 'C'); if (!o.noLantern) cv.put(o.lantern === 'bright' ? LANTERN_BRIGHT : LANTERN, ra[2] - 1 + (o.lx || 0), ra[3] + b + 2 + (o.ly || 0)); }
  cv.put(o.head || HEAD_D, 6 + (o.hx || 0), b + (o.hy || 0));
  if (o.raFront) { limb(cv, ra[0], ra[1] + b, ra[2], ra[3] + b, 'c', 'C'); if (!o.noLantern) cv.put(o.lantern === 'bright' ? LANTERN_BRIGHT : LANTERN, ra[2] - 1 + (o.lx || 0), ra[3] + b - 5 + (o.ly || 0)); hand(cv, ra[2], ra[3] + b); }
  limb(cv, la[0], la[1] + b, la[2], la[3] + b);
  if (o.pole && !o.poleBehind) { pole(cv, ...o.pole); hand(cv, la[2], la[3] + b); }
  if (o.post) o.post(cv);
  return cv.grid();
}
const D_POLE = [5, 18, 5, 6, -1];
const idle_down = [down({ pole: D_POLE }), down({ bob: 1, pole: [5, 19, 5, 7, -1] })];
const shD = (dy, dx = 0) => [21 + dx, 13 + dy, -2 + dx, 5 + dy, -1];       // pole across the shoulders
const walk_down = [
  down({ bob: 1, legs: LEGS_D.runL, legY: -1, pole: shD(1), poleBehind: true, la: [6, 11, 4, 13], ra: [16, 11, 18, 14], flare: 1, lx: 1 }),
  down({ bob: 2, legs: LEGS_D.stand, pole: shD(2), poleBehind: true, la: [6, 11, 4, 12], ra: [16, 11, 18, 13], ly: 1 }),
  down({ bob: -1, legs: LEGS_D.air, legY: -1, pole: shD(-1, 1), poleBehind: true, la: [6, 11, 4, 10], ra: [16, 11, 19, 11], flare: 1, lx: 1, ly: -1 }),
  down({ bob: 1, legs: LEGS_D.runR, legY: -1, pole: shD(1, 1), poleBehind: true, la: [6, 11, 4, 13], ra: [16, 11, 18, 12], flare: 1 }),
  down({ bob: 2, legs: LEGS_D.stand, pole: shD(2, 1), poleBehind: true, la: [6, 11, 4, 12], ra: [16, 11, 17, 13], ly: 1 }),
  down({ bob: -1, legs: LEGS_D.air.map(q => [...q].reverse().join('')), legY: -1, pole: shD(-1), poleBehind: true, la: [6, 11, 4, 10], ra: [16, 11, 18, 11], flare: 1, ly: -1 }),
];
const trailC = (cx, cy, R, a0, a1, th = 3) => cv => { for (let a = a0; a <= a1; a += 1.2) for (let q = 0; q < th; q++) { const t = (a - a0) / (a1 - a0), u = th < 0 ? 1 - t : t; if (q > 0 && u < 0.3 * q) continue; const x = cx + Math.cos(a / 57.3) * (R - q), y = cy + Math.sin(a / 57.3) * (R - q) * 0.85; if (cv.get(Math.round(x), Math.round(y)) === '.') cv.set(x, y, q === 0 ? 'L' : q === 1 ? 'Y' : 'o'); } };
const atk_down = [
  down({ bob: 0, legs: LEGS_D.wide, la: [6, 11, 3, 7], pole: [6, 12, -5, -4, 1], ra: [16, 11, 19, 12], hx: 1, flare: 1 }),                              // coil: pole high behind the shoulder
  down({ bob: 3, legs: LEGS_D.deep, la: [6, 11, 9, 16], pole: [8, 14, 15, 23, -1], ra: [16, 11, 20, 9], hy: 1, flare: 2, post: trailC(11, 11, 17, 78, 168) }),       // slam down across the front
  down({ bob: 3, legs: LEGS_D.deep, la: [6, 11, 12, 15], pole: [11, 16, 26, 20, -1], ra: [16, 11, 19, 10], hx: 1, hy: 1, flare: 2, post: trailC(11, 11, 17, 36, 84, 2) }),    // carried out to the far side
  down({ bob: 1, legs: LEGS_D.wide, la: [6, 11, 7, 14], pole: [10, 18, 2, 7, 1], flare: 1 }),
];

// ------------------------------------------------------------------ facing UP (back view: the pack is the star)
const HEAD_U = P(`
  ....nnnnnn..
  ..nnRooRRon.
  .nRRooRRRRn.
  nRRoRRRRRRrn
  nRRRRRRRRRrn
  nRRRRRRRRrrn
  nrRRRrRRRrrn
  nrrRrrrRrrrn
  .nrrnrrnrrn.
  ..nnddddnn..`);
const TORSO_U = P(`
  kCCCCCCk
  kCCCCCCk
  kqCCCCck
  kqCCCCck
  kCCCCCck
  kwwwwwwk
  kcCccCck`);
const PACK_U = P(`
  .nnnnnnnnnnnnnn.
  nTttttttttttttMn
  nMtnMMMMMMMMnMwn
  .nnnnnnnnnnnnnn.
  ...nWWWWWWWWn...
  ...nWtWWWWWwn...
  ...nWWWYYWWwn...
  ...nwwwYywwwn...
  ...nWWWWWWwwn...
  ....nnnnnnnn....`);
function up(o = {}) {
  const b = o.bob || 0, cv = new Cv(24, 24);
  const la = o.la || [16, 11, 16, 14], ra = o.ra || [6, 11, 5, 13];   // weapon arm is now on the viewer's right
  if (o.pole && o.poleBehind) pole(cv, ...o.pole);
  cv.put(o.legs || LEGS_D.stand, 6 + (o.legX || 0), 17 + (o.legY || 0));
  if (o.flare) { cv.put(P(`kCk\nkck\n.k.`), 5 - o.flare, 14 + b); cv.put(P(`kck\nkck\n.k.`), 16 + o.flare, 14 + b); }
  cv.put(TORSO_U, 8, 10 + b); if (o.under) o.under(cv);
  limb(cv, ra[0], ra[1] + b, ra[2], ra[3] + b, 'c', 'C');
  if (!o.noLantern) cv.put(LANTERN, ra[2] - 2 + (o.lx || 0), ra[3] + b + 2 + (o.ly || 0));
  if (o.armBehind) limb(cv, la[0], la[1] + b, la[2], la[3] + b);
  cv.put(HEAD_U, 6 + (o.hx || 0), b);
  cv.put(PACK_U, 4 + (o.packX || 0), 8 + b + (o.packY || 0));
  if (!o.armBehind) { limb(cv, la[0], la[1] + b, la[2], la[3] + b); }
  if (o.pole && !o.poleBehind) { pole(cv, ...o.pole); hand(cv, la[2], la[3] + b); }
  return cv.grid();
}
const U_POLE = [18, 18, 18, 6, 1];
const idle_up = [up({ pole: U_POLE }), up({ bob: 1, pole: [18, 19, 18, 7, 1] })];
const shU = (dy, dx = 0) => [2 + dx, 14 + dy, 25 + dx, 5 + dy, 1];
const walk_up = [
  up({ bob: 1, legs: LEGS_D.runL, legY: -1, pole: shU(1), poleBehind: true, la: [16, 11, 18, 13], ra: [6, 11, 4, 12], flare: 1, packY: 1 }),
  up({ bob: 2, legs: LEGS_D.stand, pole: shU(2), poleBehind: true, la: [16, 11, 18, 12], ra: [6, 11, 4, 13], packY: 1, ly: 1 }),
  up({ bob: -1, legs: LEGS_D.air, legY: -1, pole: shU(-1, -1), poleBehind: true, la: [16, 11, 18, 10], ra: [6, 11, 3, 11], flare: 1, packY: -1, lx: -1 }),
  up({ bob: 1, legs: LEGS_D.runR, legY: -1, pole: shU(1), poleBehind: true, la: [16, 11, 18, 13], ra: [6, 11, 4, 14], flare: 1, packY: 1 }),
  up({ bob: 2, legs: LEGS_D.stand, pole: shU(2), poleBehind: true, la: [16, 11, 18, 12], ra: [6, 11, 5, 13], packY: 1, ly: 1 }),
  up({ bob: -1, legs: LEGS_D.air.map(q => [...q].reverse().join('')), legY: -1, pole: shU(-1, -1), poleBehind: true, la: [16, 11, 18, 10], ra: [6, 11, 4, 11], flare: 1, packY: -1 }),
];
const atk_up = [
  up({ bob: 2, legs: LEGS_D.wide, la: [16, 11, 19, 14], pole: [17, 12, 27, 22, -1], packX: -1, flare: 1 }),                                                  // coil low behind
  up({ bob: 0, legs: LEGS_D.deep, la: [16, 11, 19, 6], pole: [19, 9, 13, -8, -1], ra: [6, 11, 3, 14], flare: 2, packY: 1, under: trailC(11, 9, 17, -80, 10) }),           // whipped up past the head
  up({ bob: 1, legs: LEGS_D.deep, la: [16, 11, 13, 7], pole: [8, 12, -5, 1, -1], poleBehind: true, armBehind: true, ra: [6, 11, 3, 13], flare: 2, packX: 1, under: trailC(11, 9, 17, -150, -84, 2) }),
  up({ bob: 1, legs: LEGS_D.wide, la: [16, 11, 17, 12], pole: [18, 17, 21, 4, 1], flare: 1 }),
];

// ------------------------------------------------------------------ facing RIGHT (side view; engine mirrors for left)
const HEAD_R = P(`
  .nn..nnnn...
  nRonnRooRnn.
  .nRRooRRRRRn
  nRRoRRRRRRRn
  nrRRRRRRRRRn
  nrRRRRRrRrRn
  nrrRRrSS6kSn
  nrrRrdSskksn
  .nrrrsSSsdn.
  ..nnnnssnn..`);
const TORSO_R = P(`
  kWCCook
  kWqCCRk
  kqCCCCk
  kqCCCCk
  kCCCtMk
  kwwwwYk
  kcCCcck`);
const PACK_R = P(`
  ..nnnn..
  .nTttMn.
  .ntnMtn.
  .nMttwn.
  nnnnnnn.
  nWWWWWn.
  nWtWWwn.
  nWWWYwn.
  nWWWWwn.
  nwwwwwn.
  .nnnnn..`);
const LEGS_R = {
  runA: P(`
    ....12221.....
    ..12221.1111..
    nWW11....111nn
    nMWn......nwwn
    nnnn......nwwn
    ...........nnn`),
  runB: P(`
    ....11221.....
    ..1111.12221..
    nww1.....123nn
    nwwn......nWWn
    nnn.......nMWn
    ...........nnn`),
  tuckA: P(`
    ....12221...
    ...1112321..
    .nwwn.nWWn..
    .nwwn.nMWWn.
    ..nn..nnnnn.`),
  tuckB: P(`
    ....11221...
    ...1231111..
    .nWWn.nwwn..
    .nMWn.nwwwn.
    ..nn..nnnnn.`),
  deep: P(`
    ...1122221....
    .1111..12221..
    nwwn.....1231.
    nwwwn....nWWWn
    nnnnn....nMWWWn
    .........nnnnnn`),
  stand: P(`
    ...12221....
    ...12321....
    ...nWWWn....
    ...nMWWWn...
    ...nnnnnn...`),
  // stride A: near leg back, far (dark) leg forward
  strideA: P(`
    ...122111...
    ..1231.111..
    .nWWn..nwwn.
    .nMWWn.nwwwn
    .nnnnn.nnnnn`),
  pass: P(`
    ...12221....
    ...12321....
    ...nnWWn....
    ...nMWWWn...
    ...nnnnnn...`),
  // stride B: near leg forward, far leg back
  strideB: P(`
    ...111221...
    ..111.1231..
    .nwwn..nWWn.
    .nwwwn.nMWWn
    .nnnnn.nnnnn`),
  lunge: P(`
    ..1112221...
    .111...1231.
    nwwn...nWWn.
    nwwwn..nMWWn
    nnnnn..nnnnn`),
};
// coat tails and kerchief ends that lag behind the body; w = wind 0..3
const TAIL = [P(`
  kCk
  kck
  .k.`), P(`
  .kCCk
  kcCck
  kckk.`), P(`
  ..kkCCk
  kkCCcck
  kcckkk.`), P(`
  kkk.kCCk
  kcCkCcck
  .kkckkk.`)];
const KERCH = [null, P(`
  noo
  .nn`), P(`
  noR.
  .noo
  ..nn`), P(`
  oo..
  nRoo
  .nnR`)];
function right(o = {}) {
  const b = o.bob || 0, lean = o.lean || 0, cv = new Cv(24, 24), T = TAIL[o.wind || 0];
  const arm = o.arm || [12, 11, 13, 14];
  if (o.pole && o.poleBehind) pole(cv, ...o.pole);
  cv.put(o.legs || LEGS_R.stand, 6 + (o.legX || 0), 17 + (o.legY || 0));
  if (o.wind) cv.put(T, 9 + lean - T[0].length + 3, 15 + b);
  if (!o.noLantern) cv.put(LANTERN, 4 + lean + (o.lx || 0), 15 + b + (o.ly || 0));
  cv.put(PACK_R, 2 + lean + (o.packX || 0), 6 + b + (o.packY || 0));
  cv.put(TORSO_R, 9 + lean, 10 + b);
  cv.put(o.head || HEAD_R, 7 + lean + (o.hx || 0), b + (o.hy || 0));
  if (o.kerch) cv.put(KERCH[o.kerch], 5 + lean + (o.hx || 0), 9 + b);
  if (o.under) o.under(cv);
  limb(cv, arm[0] + lean, arm[1] + b, arm[2] + lean, arm[3] + b);
  if (o.pole && !o.poleBehind) { pole(cv, ...o.pole); hand(cv, arm[2] + lean, arm[3] + b); }
  return cv.grid();
}
const R_POLE = [18, 18, 18, 6, 1];
const R_ARM = [12, 11, 17, 13];
const idle_right = [right({ arm: R_ARM, pole: R_POLE }), right({ bob: 1, arm: R_ARM, pole: [18, 19, 18, 7, 1] })];
const RUN_ARM = [12, 11, 16, 13], shoulder = (dy, t = 0) => [20, 15 + dy, -4, 5 + dy + t, -1];      // the pole rides level over the shoulder at a run
const walk_right = [
  right({ lean: 2, bob: 1, legs: LEGS_R.runA, legY: -1, arm: RUN_ARM, pole: shoulder(1), poleBehind: true, wind: 2, kerch: 1, lx: -3, ly: -1, packY: 1 }),
  right({ lean: 2, bob: 2, legs: LEGS_R.tuckA, arm: RUN_ARM, pole: shoulder(2, 1), poleBehind: true, wind: 1, kerch: 2, lx: -1, ly: 1, packY: 1 }),
  right({ lean: 3, bob: -1, legs: LEGS_R.tuckB, legX: 1, legY: -1, arm: [12, 11, 16, 12], pole: shoulder(-1, -1), poleBehind: true, wind: 3, kerch: 3, lx: 1, ly: 0, packY: -1 }),
  right({ lean: 2, bob: 1, legs: LEGS_R.runB, legY: -1, arm: RUN_ARM, pole: shoulder(1), poleBehind: true, wind: 2, kerch: 2, lx: 2, ly: -1, packY: 1 }),
  right({ lean: 2, bob: 2, legs: LEGS_R.tuckB, arm: RUN_ARM, pole: shoulder(2, 1), poleBehind: true, wind: 1, kerch: 1, lx: 0, ly: 1, packY: 1 }),
  right({ lean: 3, bob: -1, legs: LEGS_R.tuckA, legX: 1, legY: -1, arm: [12, 11, 16, 12], pole: shoulder(-1, -1), poleBehind: true, wind: 3, kerch: 3, lx: -2, ly: 0, packY: -1 }),
];
// swing trail of the bronze hook, painted into the pose so the blow reads even when frozen by hit-stop
const trail = (cx, cy, R, a0, a1, th = 3) => cv => { for (let a = a0; a <= a1; a += 1.2) for (let q = 0; q < th; q++) { const t = (a - a0) / (a1 - a0), rr = R - q; if (q > 0 && t < 0.3 * q) continue; const x = cx + Math.cos(a / 57.3) * rr, y = cy + Math.sin(a / 57.3) * rr; if (cv.get(Math.round(x), Math.round(y)) === '.') cv.set(x, y, q === 0 ? 'L' : q === 1 ? 'Y' : 'o'); } };
const atk_right = [
  right({ lean: -3, bob: 1, legs: LEGS_R.lunge, legX: -2, arm: [12, 11, 8, 7], pole: [11, 11, -4, -5, -1], hx: -1, wind: 0, lx: 1 }),        // coil: weight on the back foot, pole cocked far behind
  right({ lean: 5, bob: 2, legs: LEGS_R.deep, arm: [13, 11, 18, 11], pole: [18, 13, 31, 9, 1], hx: 1, wind: 3, kerch: 3, lx: -4, ly: -3, packX: -1, under: trail(16, 12, 17, -88, -14) }),   // whip through at full stretch
  right({ lean: 5, bob: 3, legs: LEGS_R.deep, arm: [13, 11, 17, 14], pole: [18, 15, 28, 23, 1], hx: 1, hy: 1, wind: 2, kerch: 2, lx: -3, ly: -1, under: trail(16, 12, 17, -20, 42, 2) }),   // low follow-through
  right({ lean: 1, bob: 1, legs: LEGS_R.lunge, arm: [12, 11, 15, 13], pole: [14, 17, 21, 5, 1], wind: 1, kerch: 1 }),                  // recover
];

// ------------------------------------------------------------------ hurt / dead / cast (single facing: toward the viewer)
const hurt = [down({
  hx: 1, head: HEAD_D_HURT, legs: LEGS_D.wide, la: [6, 11, 3, 9], ra: [16, 11, 19, 9], raFront: false, lx: 0, ly: 0,
  pole: [3, 13, 1, 2, 1], poleBehind: true,
})];
// Kes sits down dazed. Frame 0: knees go. Frame 1: sat on the ground, seeing stars, lantern set down beside.
const LEGS_SIT = P(`
  .nnnn..nnnn.
  nWWMn..nMWWn
  nWWWn..nWWWn
  .nnn....nnn.`);
function sit(star) {
  const cv = new Cv(24, 24);
  cv.put(ROLL_D, 4, 13);
  cv.put(P(`
    kWCooCWk
    kWCRoCWk
    kWqCCCWk
    kCCCCtMk
    k222222k
    k122221k`), 8, 16);
  cv.put(LEGS_SIT, 6, 20);
  limb(cv, 6, 17, 5, 19, 'C', 'q'); limb(cv, 16, 17, 17, 19, 'c', 'C');
  cv.put(star ? HEAD_D_DAZED2 : HEAD_D_DAZED, 6, 6);
  // dropped pole and lantern
  cv.put(P(`
    ..z..
    .zyz.
    zyoyz
    .zyz.`), 19, 19);
  // dizzy stars circling
  if (star) { cv.put(P(`.L.\nLYL\n.L.`), 4, 2); cv.set(17, 4, 'Y'); cv.set(11, 1, 'L'); }
  else { cv.put(P(`.L.\nLYL\n.L.`), 16, 2); cv.set(6, 4, 'Y'); cv.set(12, 1, 'L'); }
  return cv.grid();
}
const dead = [
  down({ bob: 3, head: HEAD_D_HURT, legs: LEGS_D.wide, la: [6, 11, 4, 12], ra: [16, 11, 18, 12], pole: [2, 20, 4, 8, -1], poleBehind: true }),
  sit(false),
];
const dazed = [sit(false), sit(true)];   // optional loop to hold after 'dead' finishes
// lantern raised high in the off hand
const glow = (big) => (cv) => {
  const cx = 19, cy = big ? 2 : 3;
  const pts = big ? [[-3, 0], [3, 0], [0, -2], [-2, -2], [2, -2], [-2, 3], [3, 3]] : [[-3, 1], [3, 1], [-2, -1], [2, -1]];
  for (const [dx, dy] of pts) cv.set(cx + dx, cy + dy, big ? 'L' : 'Y');
};
const cast = [
  down({ ra: [16, 11, 18, 7], raFront: true, pole: D_POLE, post: glow(false) }),
  down({ ra: [16, 11, 18, 6], raFront: true, lantern: 'bright', pole: D_POLE, head: HEAD_D_BLINK, post: glow(true) }),
];

export const hero = { w: CW, h: CH, ax: 12 + OX, ay: 22 + OY, anims: {
  idle_down: anim(500, idle_down), idle_up: anim(500, idle_up), idle_right: anim(500, idle_right),
  walk_down: anim(82, walk_down), walk_up: anim(82, walk_up), walk_right: anim(82, walk_right),
  atk_down: anim(70, atk_down, { loop: false }), atk_up: anim(70, atk_up, { loop: false }), atk_right: anim(70, atk_right, { loop: false }),
  hurt: anim(200, hurt, { loop: false }),
  dead: anim(280, dead, { loop: false }),
  dazed: anim(320, dazed),
  cast: anim(140, cast, { loop: false }),
} };
