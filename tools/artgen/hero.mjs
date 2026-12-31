// Kes Marlow. Source for src/art/hero.js (run tools/artgen/build.mjs).
// 24x24 cell, feet on row 21 (anchor 12,22). Head 12x10, body 7 rows, legs 5 rows.
// Kes's right hand (viewer's left when facing down) holds the hooked lamplighter's pole, the off hand holds the lantern.
import { P, Cv, anim } from './lib.mjs';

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
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (L.get(x, y) === '.') {
    if (L.get(x - 1, y) !== '.' || L.get(x + 1, y) !== '.' || L.get(x, y - 1) !== '.' || L.get(x, y + 1) !== '.') {
      const under = cv.get(x, y); cv.set(x, y, (soft && !DARK.has(under)) ? soft : out); } }
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) cv.set(x, y, L.get(x, y));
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
  ....nnnn....
  ..nnRooRnn..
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
  cv.put(o.legs || LEGS_D.stand, 6, 17);
  cv.put(TORSO_D, 8, 10 + b);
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
const walk_down = [
  down({ bob: 1, legs: LEGS_D.stepL, pole: [5, 18, 5, 6, -1], la: [6, 11, 6, 13], ra: [16, 11, 17, 14] }),
  down({ pole: D_POLE }),
  down({ bob: 1, legs: LEGS_D.stepR, pole: [5, 20, 5, 8, -1], la: [6, 11, 6, 15], ra: [16, 11, 17, 12] }),
  down({ pole: D_POLE }),
];
const atk_down = [
  // wind-up: pole cocked high over the shoulder, weight back
  down({ hy: 0, legs: LEGS_D.stand, la: [6, 11, 4, 8], pole: [6, 12, 1, 3, 1], poleBehind: false }),
  // swing: lunge, pole whipped down across the front
  down({ bob: 1, legs: LEGS_D.lunge, la: [6, 11, 9, 15], pole: [8, 13, 14, 22, -1] }),
  // follow-through: pole carried out to the far side, low
  down({ bob: 1, legs: LEGS_D.lunge, la: [6, 11, 11, 14], pole: [10, 14, 20, 19, -1], ra: [16, 11, 18, 11] }),
  // recover
  down({ legs: LEGS_D.stand, la: [6, 11, 7, 14], pole: [9, 17, 3, 9, 1] }),
];

// ------------------------------------------------------------------ facing UP (back view: the pack is the star)
const HEAD_U = P(`
  ....nnnn....
  ..nnRooRnn..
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
  cv.put(o.legs || LEGS_D.stand, 6, 17);
  cv.put(TORSO_U, 8, 10 + b);
  limb(cv, ra[0], ra[1] + b, ra[2], ra[3] + b, 'c', 'C');
  if (!o.noLantern) cv.put(LANTERN, ra[2] - 2 + (o.lx || 0), ra[3] + b + 2 + (o.ly || 0));
  if (o.armBehind) limb(cv, la[0], la[1] + b, la[2], la[3] + b);
  cv.put(HEAD_U, 6 + (o.hx || 0), b);
  cv.put(PACK_U, 4, 8 + b);
  if (!o.armBehind) { limb(cv, la[0], la[1] + b, la[2], la[3] + b); }
  if (o.pole && !o.poleBehind) { pole(cv, ...o.pole); hand(cv, la[2], la[3] + b); }
  return cv.grid();
}
const U_POLE = [18, 18, 18, 6, 1];
const idle_up = [up({ pole: U_POLE }), up({ bob: 1, pole: [18, 19, 18, 7, 1] })];
const walk_up = [
  up({ bob: 1, legs: LEGS_D.stepL, pole: [18, 20, 18, 8, 1], la: [16, 11, 16, 15], ra: [6, 11, 5, 12] }),
  up({ pole: U_POLE }),
  up({ bob: 1, legs: LEGS_D.stepR, pole: [18, 18, 18, 6, 1], la: [16, 11, 16, 13], ra: [6, 11, 5, 14] }),
  up({ pole: U_POLE }),
];
const atk_up = [
  up({ la: [16, 11, 18, 13], pole: [17, 12, 22, 19, -1] }),                                   // wind-up: pole drawn back low
  up({ bob: 1, legs: LEGS_D.lunge, la: [16, 11, 18, 8], pole: [19, 11, 15, 0, -1], armBehind: false }),          // swing: whipped up past the head
  up({ bob: 1, legs: LEGS_D.lunge, la: [16, 11, 14, 9], pole: [7, 13, 1, 6, -1], poleBehind: true, armBehind: true }), // follow-through: across to the far side
  up({ la: [16, 11, 17, 12], pole: [18, 16, 20, 5, 1] }),                                    // recover
];

// ------------------------------------------------------------------ facing RIGHT (side view; engine mirrors for left)
const HEAD_R = P(`
  ....nnnn....
  ..nnRooRnn..
  .nRRooRRRRn.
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
function right(o = {}) {
  const b = o.bob || 0, lean = o.lean || 0, cv = new Cv(24, 24);
  const arm = o.arm || [12, 11, 13, 14];
  if (o.pole && o.poleBehind) pole(cv, ...o.pole);
  cv.put(o.legs || LEGS_R.stand, 6, 17);
  if (!o.noLantern) cv.put(LANTERN, 4 + lean + (o.lx || 0), 15 + b + (o.ly || 0));
  cv.put(PACK_R, 2 + lean, 6 + b);
  cv.put(TORSO_R, 9 + lean, 10 + b);
  cv.put(o.head || HEAD_R, 7 + lean + (o.hx || 0), b);
  limb(cv, arm[0] + lean, arm[1] + b, arm[2] + lean, arm[3] + b);
  if (o.pole && !o.poleBehind) { pole(cv, ...o.pole); hand(cv, arm[2] + lean, arm[3] + b); }
  return cv.grid();
}
const R_POLE = [18, 18, 18, 6, 1];
const R_ARM = [12, 11, 17, 13];
const idle_right = [right({ arm: R_ARM, pole: R_POLE }), right({ bob: 1, arm: R_ARM, pole: [18, 19, 18, 7, 1] })];
const walk_right = [
  right({ bob: 1, legs: LEGS_R.strideA, arm: R_ARM, pole: [18, 19, 18, 7, 1], lx: -1 }),
  right({ legs: LEGS_R.pass, arm: R_ARM, pole: R_POLE }),
  right({ bob: 1, legs: LEGS_R.strideB, arm: R_ARM, pole: [18, 19, 18, 7, 1], lx: 1 }),
  right({ legs: LEGS_R.pass, arm: R_ARM, pole: R_POLE }),
];
const atk_right = [
  right({ lean: -1, arm: [12, 11, 10, 8], pole: [12, 10, 4, 1, -1] }),                              // wind-up: pole back over the shoulder
  right({ lean: 1, bob: 1, legs: LEGS_R.lunge, arm: [13, 11, 17, 11], pole: [15, 12, 22, 9, 1] }),    // swing: thrust and sweep forward
  right({ lean: 1, bob: 1, legs: LEGS_R.lunge, arm: [13, 11, 16, 14], pole: [15, 13, 21, 20, 1] }),   // follow-through: low
  right({ arm: [12, 11, 15, 13], pole: [14, 16, 19, 7, 1] }),                                       // recover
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

export const hero = { w: 24, h: 24, ax: 12, ay: 22, anims: {
  idle_down: anim(500, idle_down), idle_up: anim(500, idle_up), idle_right: anim(500, idle_right),
  walk_down: anim(120, walk_down), walk_up: anim(120, walk_up), walk_right: anim(120, walk_right),
  atk_down: anim(70, atk_down, { loop: false }), atk_up: anim(70, atk_up, { loop: false }), atk_right: anim(70, atk_right, { loop: false }),
  hurt: anim(200, hurt, { loop: false }),
  dead: anim(280, dead, { loop: false }),
  dazed: anim(320, dazed),
  cast: anim(140, cast, { loop: false }),
} };
