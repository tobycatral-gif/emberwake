// Chapter 4 Rimed (enemies), drawn facing RIGHT. Anims: move, tell, atk, hurt.
// Read at a glance:  cindermoth = tiny grey wings with an ember tail (16x16, flies)   |   slagsnail = low black iron dome with a glowing seam on a frost-blue foot
//                    bellowback = wide tan leather toad with a brass nozzle mouth      |   tells rear back or swell, open wide eyes and flash gold.
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, tone, poly, star, rime } from './c45lib.mjs';

// =================================================================== CINDERMOTH (16x16, anchor 8,14)
const M_BODY = PW(6, `
  .4444.
  444444
  344604
  333003
  .2233.`);
const M_BODY_WIDE = PW(6, `
  .4444.
  446664
  346064
  336663
  .2233.`);
const M_BODY_SHUT = PW(6, `
  .4444.
  444444
  341414
  333143
  .2233.`);
const M_TAIL = PW(4, `
  .Eo.
  EoYo
  .Eo.`);
const M_TAIL_HOT = PW(4, `
  .oY.
  oYLY
  .oY.`);
const M_TAIL_DIM = PW(4, `
  .nr.
  nrEr
  .nr.`);
const M_WING_UP = PW(7, `
  F4.....
  f34....
  .334...
  .o334..
  .E3334.
  ..33334
  ...2333`);
const M_WING_HIGH = PW(7, `
  .F4....
  .f34...
  .f34...
  ..o34..
  ..E334.
  ..3333.
  ...2333`);
const M_WING_MID = PW(8, `
  .F44....
  f3334...
  .o33344.
  ..E33333
  ....2233`);
const M_WING_DOWN = PW(7, `
  ...3444
  ..33443
  .o3333.
  .E332..
  f332...
  F2.....`);
const M_FAR_UP = PW(4, `
  .22.
  2332
  .232
  ..22`);
const M_FAR_MID = PW(4, `
  2222
  .232
  ..22`);
const up1 = part => part.map(r => r.replace(/[234]/g, k => ({ 2: '3', 3: '4', 4: '5' })[k]));
function moth(o = {}) {
  const c = new Cv(16, 16), dx = o.dx || 0, dy = o.dy || 0, bx = 7 + dx, by = 7 + dy;
  const far = new Cv(16, 16);
  if (o.wing === 'up' || o.wing === 'high') far.put(up1(M_FAR_UP), bx + 2, by - 4 - (o.wing === 'high' ? 1 : 0)); else if (o.wing === 'mid') far.put(up1(M_FAR_MID), bx + 2, by - 2);
  stamp(c, far, '1');
  const T = new Cv(16, 16); T.put(o.tail || M_TAIL, bx - 4, by + 2 + (o.tailDy || 0)); stamp(c, T, 'n');
  const B = new Cv(16, 16); B.put(o.body || M_BODY, bx, by); stamp(c, B, '1');
  // antennae
  put(c, o.ant === 'back' ? [[bx + 4, by - 1, '4'], [bx + 3, by - 2, '3'], [bx + 5, by - 2, '4']] : [[bx + 5, by - 1, '4'], [bx + 6, by - 2, '4'], [bx + 7, by - 3, '3'], [bx + 3, by - 1, '3'], [bx + 3, by - 2, '4']]);
  const Wn = new Cv(16, 16);
  if (o.wing === 'up') Wn.put(up1(M_WING_UP), bx - 5, by - 6);
  else if (o.wing === 'high') Wn.put(up1(M_WING_HIGH), bx - 4, by - 7);
  else if (o.wing === 'mid') Wn.put(up1(M_WING_MID), bx - 7 + (o.sweep || 0), by - 3);
  else Wn.put(up1(M_WING_DOWN), bx - 5, by + 1);
  stamp(c, Wn, '1');
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const cindermoth = prop(16, 16, 8, 14, null, {
  move: anim(90, [moth({ wing: 'up' }), moth({ wing: 'mid', dy: 1 }), moth({ wing: 'down', dy: 0 }), moth({ wing: 'mid', dy: -1 })]),
  // wings thrown straight up, eyes wide, the ember tail flares gold
  tell: anim(100, [
    moth({ wing: 'high', dx: -1, dy: 1, body: M_BODY_WIDE, ant: 'back' }),
    moth({ wing: 'high', dx: -1, dy: 0, body: M_BODY_WIDE, ant: 'back', tail: M_TAIL_HOT, marks: [[0, 6, 'L'], [1, 13, 'L'], [15, 3, 'L'], [14, 12, 'L'], [9, 0, 'L']] }),
  ]),
  // dart: wings swept flat back, sparks trailing
  atk: anim(80, [
    moth({ wing: 'mid', dx: 2, dy: 1, sweep: -1, tail: M_TAIL_HOT, marks: [[0, 11, 'oE'], [1, 8, 'E']] }),
    moth({ wing: 'mid', dx: 2, dy: 2, sweep: -1, tail: M_TAIL_HOT, marks: [[0, 12, 'Yo'], [0, 9, 'o'], [2, 14, 'E']] }),
  ], { loop: false }),
  hurt: anim(0, [moth({ wing: 'down', dx: -1, dy: 1, body: M_BODY_SHUT, tail: M_TAIL_DIM, ant: 'back', marks: [[14, 4, '6'], [1, 3, '5'], [13, 13, '4']] })]),
});

// =================================================================== SLAGSNAIL (24x24, anchor 12,20)
// o: head [dx,dy] (stretch / rear), shell [dx,dy], eye 'n'|'wide'|'shut'|'mad', seam (glow keys [dim, hot]), squash, marks
function snail(o = {}) {
  const c = new Cv(24, 24), hd = o.head || [0, 0], sd = o.shell || [0, 0], hx = 16 + hd[0], hy = 11 + hd[1], GY = 19;
  // foot: a flat frost-blue slug, tail to the left
  const F = new Cv(24, 24), tail = 1 + (o.tail || 0), front = Math.min(22, hx + 2);
  for (let x = tail; x <= front; x++) { const e = Math.min(x - tail, front - x); const top = GY - (e > 1 ? 3 : e > 0 ? 2 : 1);
    for (let y = top; y <= GY; y++) F.set(x, y, y === GY ? 'B' : y === top ? 'F' : 'f'); }
  // neck and head
  limb(F, hx - 1, GY - 2, hx, hy + 1, 2.2, 2.0, tone(['B', 'f', 'F']));
  ball(F, hx + 0.5, hy, 2.9, 2.6, ['B', 'f', 'F']);
  // eye stalks
  const st = o.stalk || [[-1, -5], [3, -5]];
  for (const [sx, sy] of st) F.line(hx + (sx < 0 ? -1 : 2), hy - 2, hx + sx, hy + sy + 2, 'f');
  stamp(c, F, 'u');
  if (!o.noMouth) put(c, o.mouth === 'o' ? [[hx + 2, hy + 1, 'uu'], [hx + 2, hy + 2, 'uu']] : [[hx + 2, hy + 1, 'u'], [hx + 3, hy + 1, 'u']]);
  // eyes on the stalk tips
  for (const [sx, sy] of st) { const ex = hx + sx, ey = hy + sy;
    if (o.eye === 'wide') put(c, [[ex - 1, ey - 1, 'uuuu'], [ex - 1, ey, 'u66u'], [ex - 1, ey + 1, 'u60u'], [ex - 1, ey + 2, 'uuuu']]);
    else if (o.eye === 'shut') put(c, [[ex - 1, ey, 'uuu'], [ex - 1, ey + 1, 'fff']]);
    else if (o.eye === 'mad') put(c, [[ex - 1, ey - 1, 'uuuu'], [ex - 1, ey, 'uu6u'], [ex - 1, ey + 1, 'u00u'], [ex - 1, ey + 2, 'uuuu']]);
    else put(c, [[ex - 1, ey - 1, 'uuuu'], [ex - 1, ey, 'u60u'], [ex - 1, ey + 1, 'u00u'], [ex - 1, ey + 2, 'uuuu']]); }
  // the shell: a black iron dome with a spiral seam that still glows
  const S = new Cv(24, 24), scx = 8 + sd[0], scy = 10.5 + sd[1], rx = 7.2, ry = o.squash ? 5.4 : 6.4;
  ball(S, scx, scy, rx, ry, ['1', '2', '3']);
  const glow = o.seam || ['E', 'o'];
  for (let a = 0; a < 2.5 * Math.PI * 2; a += 0.08) { const r = 0.6 + a * 0.42, x = Math.round(scx + 0.5 + Math.cos(a + 0.6) * r), y = Math.round(scy + 0.5 + Math.sin(a + 0.6) * r * (ry / rx)); if (S.get(x, y) !== '.' && r < rx - 1.2) S.set(x, y, (Math.floor(a * 3) % 4 === 0) ? glow[1] : glow[0]); }
  // rim plate where the shell meets the foot, rivets, rime on top
  for (let x = Math.round(scx - rx + 1); x <= Math.round(scx + rx - 1); x++) { const y = Math.round(scy + ry * Math.sqrt(Math.max(0, 1 - ((x - scx) / rx) ** 2))); if (S.get(x, y) !== '.') S.set(x, y, x < scx - 2 ? '3' : '2'); }
  put(S, [[Math.round(scx - 5), Math.round(scy + 1), '4'], [Math.round(scx + 5), Math.round(scy - 1), '3']]);
  rime(S, Math.round(scx - 6), Math.round(scx + 1), 5, 0.85, 2);
  stamp(c, S, '0');
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const slagsnail = prop(24, 24, 12, 20, null, {
  move: anim(220, [
    snail({}),
    snail({ head: [2, 0], stalk: [[-1, -5], [3, -4]] }),
    snail({ head: [2, 0], shell: [1, -1], tail: 1 }),
    snail({ head: [1, 0], shell: [2, 0], tail: 2, stalk: [[-1, -4], [3, -5]] }),
  ]),
  // rears its head right back over the shell, eyes wide; the seam flares gold
  tell: anim(120, [
    snail({ head: [-3, -4], eye: 'wide', mouth: 'o', stalk: [[-2, -5], [2, -5]], shell: [-1, 1] }),
    snail({ head: [-3, -5], eye: 'wide', mouth: 'o', stalk: [[-2, -5], [2, -5]], shell: [-1, 1], seam: ['Y', 'L'], marks: [[22, 2, 'L'], [23, 9, 'L'], [0, 3, 'L'], [11, 0, 'L'], [21, 14, 'L']] }),
  ]),
  // snaps forward and low, slag spat ahead
  atk: anim(100, [
    snail({ head: [3, 3], eye: 'mad', mouth: 'o', stalk: [[-2, -4], [2, -4]], shell: [2, 0], tail: 2, seam: ['o', 'Y'] }),
    snail({ head: [4, 4], eye: 'mad', mouth: 'o', stalk: [[-3, -4], [1, -4]], shell: [3, 0], tail: 3, seam: ['o', 'Y'], marks: [[0, 15, 'ff'], [1, 12, 'f'], [23, 12, 'E'], [23, 17, 'o']] }),
  ], { loop: false }),
  // pulls in under the dome
  hurt: anim(0, [snail({ head: [-5, 3], eye: 'shut', noMouth: true, stalk: [[-1, -3], [2, -3]], shell: [1, 1], squash: true, seam: ['r', 'E'], marks: [[20, 5, '6'], [22, 9, 'F'], [1, 5, '5'], [19, 2, 'f']] })]),
});

// =================================================================== BELLOWBACK (24x24, anchor 12,20)
// o: rx, ry (body radii), dy, eye, nozzle [dx,dy], pleat (light key), legs phase, marks
function toad(o = {}) {
  const c = new Cv(24, 24), rx = o.rx ?? 8, ry = o.ry ?? 5.5, GY = 19, cx = 10.5 + (o.dx || 0), cy = GY - ry + 1 - (o.hop || 0);
  // back leg (haunch + long foot) and front foot
  const Lg = new Cv(24, 24), lp = o.legs || 0;
  ball(Lg, cx - rx + 2, GY - 2 - (o.hop || 0) * 0.5, 3.2, 2.8, ['w', 'W', 'M']);
  put(Lg, [[Math.round(cx - rx - 2 - lp), GY, 'WWWMM'], [Math.round(cx - rx - 2 - lp), GY - 1, 'M']]);
  put(Lg, [[Math.round(cx + rx - 4 + lp), GY - 1, 'WM'], [Math.round(cx + rx - 4 + lp), GY, 'WMMt']]);
  stamp(c, Lg, 'n');
  // the bag: leather sides pleated like a bellows
  const B = new Cv(24, 24);
  ell(B, cx, cy, rx, ry, (x, y, nx, ny) => { const d = nx * 0.6 + ny * 0.8; let col = d > 0.45 ? 'w' : d < -0.45 ? 't' : 'M';
    if (ny > -0.25 && mod(Math.round(x - cx), 3) === 0 && Math.abs(nx) < 0.85) col = d > 0.2 ? 'n' : 'W';          // pleat creases
    if (ny > 0.55) col = col === 'n' ? 'n' : 'W';
    return col; });
  // pale throat under the mouth
  ell(B, cx + rx * 0.55, cy + ry * 0.35, rx * 0.3, ry * 0.4, 'T');
  stamp(c, B, 'n');
  // wooden top board with brass studs, rimed
  const Bd = new Cv(24, 24), by = Math.round(cy - ry);
  ell(Bd, cx - 1, by + 0.6, rx * 0.72, 1.3, (x, y, nx, ny) => ny < 0 ? 'M' : 'W');
  rime(Bd, Math.round(cx - rx * 0.7), Math.round(cx + 1), 9, 0.8);
  stamp(c, Bd, 'n');
  put(c, [[Math.round(cx - 4), by + 1, 'Y'], [Math.round(cx), by + 1, 'Y']]);
  // eyes: two domes on top of the head
  const ey = by - 1 + (o.eyeDy || 0), exs = [Math.round(cx + rx * 0.25), Math.round(cx + rx * 0.25) + 5];
  for (const ex of exs) {
    if (o.eye === 'wide') put(c, [[ex, ey - 2, 'nnn'], [ex - 1, ey - 1, 'n666n'], [ex - 1, ey, 'n660n'], [ex - 1, ey + 1, 'n666n'], [ex, ey + 2, 'nnn']]);
    else if (o.eye === 'shut') put(c, [[ex, ey - 1, 'nnn'], [ex - 1, ey, 'nMMMn'], [ex - 1, ey + 1, 'nnnnn']]);
    else if (o.eye === 'mad') put(c, [[ex, ey - 1, 'nnn'], [ex - 1, ey, 'nnn6n'], [ex - 1, ey + 1, 'n600n'], [ex, ey + 2, 'nnn']]);
    else put(c, [[ex, ey - 1, 'nnn'], [ex - 1, ey, 'nF60n'], [ex - 1, ey + 1, 'n600n'], [ex, ey + 2, 'nnn']]); }
  // brass nozzle mouth
  const nz = o.nozzle || [0, 0], nx0 = Math.round(cx + rx - 1) + nz[0], ny0 = Math.round(cy + (o.nzy ?? 0)) + nz[1];
  const N = new Cv(24, 24); put(N, [[nx0, ny0 - 1, 'YY'], [nx0, ny0, 'yYYY'], [nx0, ny0 + 1, 'yyyY'], [nx0, ny0 + 2, 'yy']]);
  if (o.flash) put(N, [[nx0, ny0 - 1, 'LL'], [nx0, ny0, 'YLLL'], [nx0, ny0 + 1, 'YYYL'], [nx0, ny0 + 2, 'YY']]);
  stamp(c, N, 'z');
  c.set(nx0 + 3, ny0, 'z'); c.set(nx0 + 3, ny0 + 1, '0');
  if (o.marks) put(c, o.marks);
  return c.grid();
}
const bellowback = prop(24, 24, 12, 20, null, {
  // waddle: the bag breathes in and out as it steps
  move: anim(170, [
    toad({ rx: 8, ry: 5.5 }),
    toad({ rx: 7.6, ry: 6.2, legs: 1, hop: 1 }),
    toad({ rx: 8, ry: 5.5, dx: 1 }),
    toad({ rx: 8.4, ry: 5, legs: -1, dx: 1 }),
  ]),
  // swells to twice its height, eyes wide, the nozzle flashes
  tell: anim(130, [
    toad({ rx: 8.6, ry: 7.6, eye: 'wide', dx: -1, nzy: 1 }),
    toad({ rx: 9, ry: 8.4, eye: 'wide', dx: -1, nzy: 1, flash: true, marks: [[23, 6, 'L'], [22, 16, 'L'], [0, 4, 'L'], [3, 1, 'L'], [21, 2, 'L']] }),
  ]),
  // slams flat and blows: gust lines leave the nozzle
  atk: anim(90, [
    toad({ rx: 9, ry: 4.2, eye: 'mad', dx: 0, nozzle: [1, 0], marks: [[22, 12, '6'], [21, 18, 'F']] }),
    toad({ rx: 9.4, ry: 3.6, eye: 'mad', dx: 0, nozzle: [1, 0], marks: [[22, 13, '66'], [21, 11, 'F'], [22, 18, 'FF'], [23, 16, '6'], [0, 13, '5']] }),
  ], { loop: false }),
  hurt: anim(0, [toad({ rx: 8.8, ry: 4.6, eye: 'shut', dx: -1, nozzle: [0, -1], marks: [[20, 4, '6'], [22, 8, '5'], [1, 8, '6'], [3, 5, 'F']] })]),
});

// =================================================================== GUST (bellowback's shot; 16x16, anchor 8,8, anim `fly`)
// a cold crescent of air, bright on its leading (right) rim, two streaks trailing
function gustShot(f) {
  const c = new Cv(16, 16), G = new Cv(16, 16), cx = 3 + f, R = 7;
  for (let a = -68; a <= 68; a += 2) { const r = a * Math.PI / 180, ca = Math.cos(r), sa = Math.sin(r), edge = Math.abs(a) > 50;
    G.set(Math.round(cx + ca * R), Math.round(8 + sa * R), '6'); if (!edge) G.set(Math.round(cx + ca * (R - 1)), Math.round(8 + sa * (R - 1)), 'F'); if (Math.abs(a) < 34) G.set(Math.round(cx + ca * (R - 2)), Math.round(8 + sa * (R - 2)), 'f'); }
  put(G, f ? [[1, 5, 'fF'], [0, 8, 'fFF'], [2, 11, 'fF']] : [[2, 5, 'fF'], [1, 8, 'ffF'], [1, 11, 'fF']]);
  stamp(c, G, 'B');
  return c.grid();
}
const gust = prop(16, 16, 8, 8, null, { fly: anim(90, [gustShot(0), gustShot(1)]) });

export const MOBS = { cindermoth, slagsnail, bellowback, gust };
