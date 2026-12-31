// Chapter 1 Rimed (enemies). 24x24 cells, drawn facing RIGHT, anchor (12,20). Anims: move, tell, atk, hurt.
// Read at a glance:  sudskipper = low, wide, white foam with copper claws   |   peg_gull = grey wings, long wooden peg beak, hovering
//                    billow = tall ice-blue sheet on its own bit of line    |   tells rear back, open wide eyes and flash gold.
import { Cv, P, PW, ell, ball, stamp, anim, shift, shear, rnd, mod, prop } from './envlib.mjs';
const put = (c, list) => { for (const [x, y, s] of list) for (let i = 0; i < s.length; i++) c.set(x + i, y, s[i]); return c; };

// =================================================================== SUDSKIPPER (foam crab)
const FOAM = PW(14, `
  ...1111..11...
  ..1FfF611Ff1..
  .1F6666666661.
  16F66666666651
  16666666F66651
  16665666666551
  15666666665551
  .155666655551.
  ..1111111111..`);
const FOAM_SQUASH = PW(16, `
  ....1111..11....
  ..11FfF611Ff1...
  .166666666666611
  16F6666666F66651
  1666566666665551
  1566666666655551
  .11555666555511.
  ...1111111111...`);
const EYE = P(`
  .nn.
  n60n
  n60n
  .nn.`);
const EYE_WIDE = P(`
  .nnn.
  n666n
  n606n
  n666n
  .nnn.`);
const EYE_SHUT = P(`
  ....
  n..n
  .nn.
  n..n`);
// front claw (toward the facing side), open / shut / raised-open with a gold flash
const CLAW_F = P(`
  .nn..n.
  nFRn.Fn
  nRRnnRn
  nRRRRRn
  .nrrrn.
  ..nnn..`);
const CLAW_F_SHUT = P(`
  .nnnn..
  noRRon.
  nRRnnRn
  nRRRRRn
  .nrrrn.
  ..nnn..`);
const CLAW_B = P(`
  .n..nn.
  nF.nRFn
  nRnnRRn
  nRRRRRn
  .nrrrn.
  ..nnn..`);
const flash = part => part.map(r => r.replace(/[oF]/g, 'L').replace(/R/g, 'Y').replace(/r/g, 'o'));
// jointed copper legs, two a side: out from the hip, then down to a pointed foot. lift raises alternate pairs.
function legs(c, bx, by, lift, reach = 0) {
  const defs = [[-1, bx + 1, by + 5, bx - 3 - reach, 0], [-1, bx + 2, by + 7, bx + 1 - reach, 1], [1, bx + 12, by + 5, bx + 16 + reach, 0], [1, bx + 11, by + 7, bx + 12 + reach, 1]];
  for (const [s, hx, hy, kx, k] of defs) { const up = k === lift ? 1 : 0, L = new Cv(24, 24), fy = (k ? 19 : 18) - up;
    L.line(hx, hy, kx + s * up, hy - up, 'R'); L.line(kx + s * up, hy - up, kx + s * (1 + up), fy, 'r'); L.set(kx + s * up, hy - up, 'o');
    stamp(c, L, 'n'); }
}
function crab(o = {}) {
  const c = new Cv(24, 24), dx = o.dx || 0, dy = o.dy || 0, bx = 5 + dx, by = 9 + dy;
  legs(c, bx, by, o.lift ?? 0, o.reach || 0);
  // arms + claws (cf = front claw on the facing side, cb = the other)
  const cf = o.cf || [17, 6], cb = o.cb || [0, 7];
  const A = new Cv(24, 24); A.line(bx + 12, by + 4, cf[0] + dx + 3, cf[1] + dy + 5, 'R'); A.line(bx + 1, by + 4, cb[0] + dx + 3, cb[1] + dy + 5, 'r');
  stamp(c, A, 'n');
  c.put(o.backClaw || CLAW_B, cb[0] + dx, cb[1] + dy);
  // eyes on copper stalks, peeking over the foam
  const E = o.eye || EYE, wide = E[0].length > 4, ex = bx + 4 + (o.ex || 0), ey = by - (wide ? 4 : 3) + (o.ey || 0);
  if (E === EYE) { c.put(P(`nRn`), ex, ey + E.length - 1); c.put(P(`nRn`), ex + 5, ey + E.length - 1); c.put(P(`nRn`), ex, ey + E.length); c.put(P(`nRn`), ex + 5, ey + E.length); }
  if (o.squash) c.put(FOAM_SQUASH, bx - 1, by + 1); else c.put(FOAM, bx, by);
  put(c, [[bx + 9, by + 6, 'q'], [bx + 3, by + 5, '5'], [bx + 4, by + 6, '5'], [bx + 8, by + 3, '55'], [bx + 7, by + 4, '5'], [bx + 10, by + 4, '5'], [bx + 8, by + 5, '5q']]);
  c.put(E, ex - (wide ? 1 : 0), ey + (o.squash ? 1 : 0)); c.put(E, ex + (wide ? 4 : 5), ey + (o.squash ? 1 : 0));
  c.put(o.frontClaw || CLAW_F, cf[0] + dx, cf[1] + dy);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const sudskipper = prop(24, 24, 12, 20, null, {
  move: anim(130, [
    crab({ lift: 0 }),
    crab({ lift: 1, dy: -1, cf: [17, 5], frontClaw: CLAW_F_SHUT }),
    crab({ lift: 1 }),
    crab({ lift: 0, dy: -1, cb: [0, 6] }),
  ]),
  // rears up: body lifted on straight legs, claws flung wide and high, eyes wide; second frame flashes gold
  tell: anim(110, [
    crab({ dy: -2, lift: 2, cf: [17, 3], cb: [0, 4], eye: EYE_WIDE, marks: [[8, 0, '6'], [15, 1, '6']] }),
    crab({ dy: -3, lift: 2, cf: [17, 3], cb: [0, 4], eye: EYE_WIDE, frontClaw: flash(CLAW_F), backClaw: flash(CLAW_B),
      marks: [[8, 0, 'L'], [15, 0, 'L'], [23, 7, 'L'], [0, 8, 'L'], [11, 0, 'L']] }),
  ]),
  // lunge: thrown forward and flattened, both claws snapping shut ahead, foam streaks behind
  atk: anim(90, [
    crab({ dx: 2, dy: 2, squash: true, lift: 2, cf: [15, 7], cb: [12, 12], frontClaw: CLAW_F, backClaw: CLAW_F, marks: [[0, 12, '66'], [1, 15, '6'], [0, 17, '55']] }),
    crab({ dx: 3, dy: 2, squash: true, lift: 2, reach: 1, cf: [14, 8], cb: [12, 13], frontClaw: CLAW_F_SHUT, backClaw: CLAW_F_SHUT, marks: [[0, 13, '666'], [2, 16, '66'], [1, 10, '5'], [23, 8, 'L'], [23, 14, 'L']] }),
  ], { loop: false }),
  hurt: anim(0, [
    crab({ dx: -2, dy: 2, squash: true, lift: 2, eye: EYE_SHUT, ey: 1, cf: [17, 5], cb: [-1, 5], marks: [[20, 2, '6'], [22, 17, '6'], [1, 3, '5'], [9, 4, '6'], [12, 5, '5']] }),
  ]),
});

// =================================================================== PEG GULL (clothes-peg beak, hovers)
const G_BODY = PW(14, `
  ....11111111..
  ..11FfF6666661
  .1556666666661
  14556666666661
  .1455666666651
  ..145556665551
  ...11455555511
  .....11111111.`);
const G_HEAD = PW(14, `
  .11111........
  1FF6661nnnnn..
  166136nTttttn.
  1666064ttttnn.
  1666663nnnnn..
  1666664MMMMMn.
  .15551nWMMMnn.
  ..111..nnnnn..`);
// head pulled back, peg beak sprung wide open, eye wide with a red rim
const G_HEAD_OPEN = PW(14, `
  .........nnnn.
  .11111.nnTttn.
  1666661nTttnn.
  166XXXnttnn...
  166X0X4Ln.....
  166XXXnMMnn...
  1666661nMMMnn.
  .15551..nnMMMn
  ..111.....nnn.`);
const G_HEAD_OPEN_FLASH = G_HEAD_OPEN.map(r => r.replace(/[tT]/g, 'L').replace(/M/g, 'Y').replace('4L', 'L6'));
const G_HEAD_HURT = PW(14, `
  .11111........
  1666661..nnn..
  16n6n61nnttn..
  166n66nTttn...
  16n6n64nn.....
  166666nMMnn...
  .15551.nMMMn..
  ..111...nnn...`);
const W_UP = P(`
  .11.....
  1F31....
  13431...
  .13431..
  .134431.
  ..134431
  ..1344431
  ...111111`);
const W_HIGH = P(`
  11......
  1F1.....
  1F31....
  13431...
  .13431..
  .134431.
  ..134431
  ..1344431
  ...111111`);
const W_MID = P(`
  ..111111...
  .1FF33331..
  1334444431.
  .1134444431
  ...11111111`);
const W_DOWN = P(`
  ..1111111
  .13444431
  .1344431.
  .134431..
  13431....
  1331.....
  .11......`);
const FEET = P(`
  nYn.nYn
  .ny..ny`);
function gull(o = {}) {
  const c = new Cv(24, 24), b = o.bob || 0, bx = 1 + (o.dx || 0), by = 7 + b;
  // far wing peeks behind the body (darker)
  if (o.wing === 'up' || o.wing === 'high') c.put(P(`
    .11.
    1221
    .1221
    ..122`), bx + 8, by - 3 - (o.wing === 'high' ? 1 : 0));
  c.put(FEET, bx + 6, by + 8 - (o.tuck ? 1 : 0));
  c.put(G_BODY, bx, by);
  const H = o.head || G_HEAD;
  c.put(H, bx + 9 + (o.hx || 0), by - 3 + (o.hy || 0) - (H.length > 8 ? 1 : 0));
  if (o.wing === 'up') c.put(W_UP, bx + 1, by - 6);
  else if (o.wing === 'high') c.put(W_HIGH, bx + 0, by - 7);
  else if (o.wing === 'down') c.put(W_DOWN, bx + 1, by + 2);
  else c.put(W_MID, bx - 2, by + 0);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
// swoop: stretched flat, wings swept back, beak leading
function gullSwoop(f) {
  const c = new Cv(24, 24), y = 9 + f;
  c.put(P(`
    .........1111111....
    ......11166666666111
    ..1111556666666666661
    .144555566666666666 1
    ..1114455556666655511
    .....11111155555111.
    ...........11111....`).map(r => r.replace(' ', '6').slice(0, 20)), 0, y);
  // swept wings
  c.put(P(`
    1111.......
    1333111....
    .1344433111
    ..113444431
    ....1111111`), 0, y - 4);
  c.put(G_HEAD, 10, y - 1);
  put(c, f ? [[0, y + 6, '666'], [1, y + 8, '55'], [3, y - 6, '66'], [0, y + 2, '6']] : [[0, y + 5, '66'], [2, y + 8, '5'], [4, y - 6, '6']]);
  return c.grid();
}
const peg_gull = prop(24, 24, 12, 20, null, {
  move: anim(120, [gull({ wing: 'up', bob: 0 }), gull({ wing: 'mid', bob: 1 }), gull({ wing: 'down', bob: 0 }), gull({ wing: 'mid', bob: -1 })]),
  tell: anim(110, [
    gull({ wing: 'high', bob: -1, head: G_HEAD_OPEN, hx: -3, hy: -1, tuck: 1 }),
    gull({ wing: 'high', bob: -2, head: G_HEAD_OPEN_FLASH, hx: -3, hy: -1, tuck: 1, marks: [[22, 1, 'L'], [23, 4, 'L'], [22, 13, 'L'], [23, 9, 'L'], [19, 0, 'L']] }),
  ]),
  atk: anim(80, [gullSwoop(0), gullSwoop(1)]),
  hurt: anim(0, [gull({ wing: 'down', bob: 1, head: G_HEAD_HURT, hy: 1, marks: [[3, 3, '6'], [2, 4, '65'], [19, 2, '5'], [21, 15, '6'], [5, 17, '5']] })]),
});

// =================================================================== BILLOW (frosted sheet on its own bit of line)
// sheet: w columns wide from (x0, y0), h tall; lean shears the hem; ph ripples it; wr adds bunching wrinkles
function billow(o = {}) {
  const c = new Cv(24, 24), S = new Cv(24, 24), w = o.w || 13, h = o.h || 12, x0 = o.x0 ?? 5, y0 = (o.y0 ?? 3), ph = o.ph || 0, lean = o.lean || 0;
  for (let i = 0; i < w; i++) {
    const u = i / (w - 1), tail = Math.sin(u * Math.PI * 3 + ph) > 0.35 ? 2 : 0, hem = y0 + h + Math.round(1.2 * Math.sin(u * Math.PI * 2 + ph * 1.3)) + tail;
    for (let y = y0; y <= hem; y++) {
      const v = (y - y0) / (hem - y0), x = x0 + i + Math.round(lean * v * v);
      let col = u > 0.86 ? 'B' : u > 0.66 ? 'f' : 'F';
      if (u < 0.12 && v > 0.2) col = '6';
      if (Math.abs(u - 0.36) < 0.05 && v > 0.55) col = 'f';                                   // a fold
      if (o.wr && (y - y0) % 3 === 2 && u > 0.1 && u < 0.9) col = (i + y) % 4 === 0 ? 'B' : 'f';   // bunched wrinkles
      if (hem - y < 1) col = 'B'; else if (hem - y < 3) col = col === 'B' ? 'B' : 'f';
      S.set(x, y, col);
    }
  }
  stamp(c, S, 'u');
  // the line it hangs from, with knotted ends and two pegs
  const rx0 = x0 - 2, rx1 = x0 + w + 1, ry = y0 - 1 + (o.droop || 0);
  const R = new Cv(24, 24); R.rect(rx0 + 1, ry, rx1 - rx0 - 1, 1, 'M'); R.set(rx0, ry - 1 + (o.droop ? 2 : 0), 'M'); R.set(rx0, ry, 'M'); R.set(rx1, ry, 'M'); R.set(rx1, ry - 1 + (o.droop ? 2 : 0), 'M');
  stamp(c, R, 'n');
  for (const px of [x0 + 1, x0 + w - 3]) c.put(P(`
    nn
    tM
    tM`), px, ry - 1);
  // face (looks right)
  const fx = x0 + Math.round(w * 0.36) + (o.fx || 0), fy = y0 + (o.fy ?? 4), gap = o.gap ?? Math.max(3, Math.round(w * 0.3));
  const eye = o.eye || 'n';
  for (const ex of [fx, fx + gap]) {
    if (eye === 'n') put(c, [[ex, fy, '00'], [ex, fy + 1, '00'], [ex, fy + 2, '0u']]), c.set(ex + 1, fy, 'F');
    else if (eye === 'wide') put(c, [[ex, fy - 1, 'uuu'], [ex - 1, fy, 'u666u'], [ex - 1, fy + 1, 'u606u'], [ex - 1, fy + 2, 'u666u'], [ex, fy + 3, 'uuu']]);
    else if (eye === 'shut') put(c, [[ex - 1, fy, 'u'], [ex, fy + 1, 'uu'], [ex - 1, fy + 2, 'u']]);
    else if (eye === 'mad') put(c, [[ex, fy, 'u0'], [ex, fy + 1, '00'], [ex, fy + 2, '00']]);
  }
  const mx = fx + Math.floor(gap / 2), my = fy + 5;
  if (o.mouth === 'o') put(c, [[mx, my, 'uu'], [mx, my + 1, '00'], [mx, my + 2, 'uu']]);
  else if (o.mouth !== false) put(c, [[mx, my, 'uu'], [mx - 1, my + 1, 'u'], [mx + 2, my + 1, 'u']]);
  put(c, o.spark || [[x0 + 2, y0 + 2, '6'], [x0 + w - 4, y0 + h - 3, '6']]);
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const billowSprite = prop(24, 24, 12, 20, null, {
  move: anim(150, [
    billow({ ph: 0, y0: 3 }),
    billow({ ph: 1.6, y0: 2, lean: 1 }),
    billow({ ph: 3.1, y0: 2 }),
    billow({ ph: 4.7, y0: 3, lean: -1 }),
  ]),
  // bunches up: narrow, tall, wrinkled, line ends drooping, eyes wide; second frame flashes gold frost
  tell: anim(110, [
    billow({ w: 9, h: 13, x0: 7, y0: 2, wr: true, eye: 'wide', gap: 4, fx: -2, mouth: false, droop: 1, spark: [[9, 5, '6']] }),
    billow({ w: 8, h: 14, x0: 8, y0: 2, wr: true, eye: 'wide', gap: 4, fx: -2, mouth: false, droop: 1, spark: [],
      marks: [[4, 3, 'L'], [3, 5, 'L'], [19, 2, 'L'], [20, 5, 'L'], [5, 12, 'L'], [19, 11, 'L'], [12, 0, 'L']] }),
  ]),
  // flicks open: snaps wide and flat, hem whipping forward, drips flying off
  atk: anim(90, [
    billow({ w: 17, h: 9, x0: 2, y0: 5, lean: 3, ph: 0.6, eye: 'mad', mouth: 'o', gap: 5, marks: [[22, 14, 'q'], [23, 11, 'C'], [22, 18, 'q']] }),
    billow({ w: 18, h: 10, x0: 2, y0: 5, lean: 2, ph: 2.2, eye: 'mad', mouth: 'o', gap: 5, marks: [[23, 16, 'q'], [22, 12, 'q'], [23, 13, 'C'], [22, 19, 'C']] }),
  ], { loop: false }),
  hurt: anim(0, [billow({ w: 11, h: 10, x0: 5, y0: 5, lean: -3, ph: 2, wr: true, eye: 'shut', mouth: 'o', droop: 1, marks: [[19, 5, '6'], [20, 8, 'F'], [3, 4, '6'], [18, 16, 'f']] })]),
});

export const MOBS = { sudskipper, peg_gull, billow: billowSprite };
