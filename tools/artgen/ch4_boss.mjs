// COLDFORGE, Bellkeeper of the Third Bell: a four-legged salamander with a pot-bellied iron furnace for a body, burning blue.
// 64x64 cell, feet anchor (32,58), drawn facing RIGHT (the engine mirrors). Rimed while fighting: blue skin, blue fire, frost on the iron.
// The `dead` pose is thawed: warm orange skin, a small orange hearth-fire, lying down content.
// Anims: idle, move, tell1/atk1 (Hammer Ring: tail-hammer raised, then slammed), tell2/atk2 (Pour: head reared, then bronze poured from the mouth),
//        tell3/atk3 (Spark Rain: crouched with the chimney charging, then erupting), hurt, phase, dead.
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, tone, poly, star, tint, rime, icicle } from './c45lib.mjs';
const W = 64, H = 64, GY = 56;
const L = () => new Cv(W, H);
const SKIN = ['U', 'b', 'B'];

// ------------------------------------------------------------------ head (side view, 18 wide). Upper part and lower jaw are separate so the mouth can open.
const HEAD_TOP = PW(18, `
  ....BBBBBB........
  ..BBfBBBBBBB......
  .BBfBBBBBBBBBB....
  BBBBBBBBBBBBfBBB..
  BbfBBBBBBBBbBBBBB.
  bbBBBBBBBBBbBBfBBB
  bbbBfBBBBBBbBBBuBB
  bbbbBBBBBBbbbBBBBB`);
const HEAD_LIP = PW(18, `
  Ubbbbbbbbuuuuuuuuu`);
const HEAD_JAW = PW(18, `
  UUbbbbbbbbBBBBBBb.
  .UUbbbbbbbbbbbbb..
  ..UUUUbbbbbbbU....
  ....UUUUUUUU......`);
const EYES = {
  calm: P(`
    .666.
    66606
    66006
    .666.`),
  angry: P(`
    uuu..
    66uuu
    66006
    .666.`),
  wide: P(`
    .666.
    66666
    66066
    66666
    .666.`),
  shut: P(`
    .....
    uu...
    ..uuu
    uu...`),
  happy: P(`
    .....
    .uuu.
    u...u
    .....`),
  glow: P(`
    .FFF.
    FF6FF
    F666F
    .FFF.`),
};
// teardrop flame on layer F rising from (x,y): height h, base half-width w
function flame(F, x, y, h, w, seed) {
  for (let i = 0; i < h; i++) { const t = i / h, hw = w * Math.pow(1 - t, 0.75) * (0.85 + 0.22 * Math.sin(i * 1.3 + seed)), sway = Math.round(Math.sin(i * 0.6 + seed * 2.1) * t * 1.8);
    for (let k = -Math.round(hw); k <= Math.round(hw); k++) { const a = Math.abs(k) / (hw + 0.5); F.set(x + k + sway, y - i, a > 0.62 || t > 0.78 ? 'B' : a > 0.28 || t > 0.45 ? 'f' : 'F'); } }
}
// quadratic bezier point
const bez = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
const HAMMER = PW(11, `
  44443Yy3333
  3333yYy2222
  3333yYy2222
  2222yyz2211
  1111zzz1111`);
const FOOT = PW(7, `
  .bBBb..
  bBBbbFF`);

// ------------------------------------------------------------------ pose composer
// o: dx, dy (body), head [dx,dy], jaw (px open), eye, legs (-1 still | 0..3 walk phase | 'brace' | 'tuck'), tail [[ctrl],[tip]] , flame (chimney flame height),
//    door (0/1 flicker), mane (flame height), thaw, fx(c, g) where g = { bx, by, hx, hy, mouth:[x,y], chim:[x,y], tip:[x,y] }
function forge(o = {}) {
  const c = L(), bx = 29 + (o.dx || 0), by = 38 + (o.dy || 0), hd = o.head || [0, 0], hx = bx + 18 + hd[0], hy = by - 6 + hd[1], jaw = o.jaw || 0;
  const thaw = !!o.thaw, sk = lay => thaw ? tint(lay, { u: 'n', U: 'r', b: 'R', B: 'o', f: 'Y', F: 'T' }) : lay, fr = lay => thaw ? tint(lay, { b: 'E', B: 'o', f: 'Y', F: 'L', 6: 'L' }) : lay;
  const legH = GY - (by + 7);
  // ---- legs (far pair first, darker)
  const legDefs = [[bx + 16, 0, true], [bx - 8, 1, true], [bx + 12, 1, false], [bx - 13, 0, false]];
  const drawLeg = (hipx, k, far) => { const Lg = L(), ph = typeof o.legs === 'number' ? o.legs : -1, up = ph >= 0 && (ph % 2 === k) ? 2 : 0, fwd = ph >= 0 ? ((ph % 2 === k) ? 2 : -1) : 0, br = o.legs === 'brace' ? (hipx > bx ? 3 : -3) : 0;
    if (o.legs === 'tuck') { ball(Lg, hipx + 1, GY - 2, 4.2, 2.6, far ? ['u', 'U', 'b'] : SKIN); put(Lg, [[hipx + 3, GY, 'bFF']]); stamp(c, sk(Lg), thaw ? 'n' : 'u'); return; }
    const fx = hipx + (hipx > bx ? 2 : -2) + fwd + br, fy = GY - up;
    limb(Lg, hipx, by + 6, fx, fy - 2, 3.3, 2.5, tone(far ? ['u', 'U', 'b'] : SKIN));
    Lg.put(far ? FOOT.map(r => r.replace(/B/g, 'b').replace(/b/g, 'U')) : FOOT, fx - 3, fy - 1);
    stamp(c, sk(Lg), thaw ? 'n' : 'u'); };
  for (const [x, k, far] of legDefs) if (far) drawLeg(x, k, far);
  // ---- tail with the hammer at its tip
  const tb = [bx - 12, by + 4], tc = (o.tail && o.tail[0]) || [3, by + 4], tt = (o.tail && o.tail[1]) || [7, by - 13];
  { const T = L(); let prev = tb; for (let i = 1; i <= 14; i++) { const p = bez(tb, tc, tt, i / 14), r0 = 4.4 - 2.2 * (i - 1) / 14, r1 = 4.4 - 2.2 * i / 14; limb(T, prev[0], prev[1], p[0], p[1], r0, r1, tone(SKIN)); prev = p; }
    for (const t of [0.25, 0.5, 0.75]) { const p = bez(tb, tc, tt, t); T.set(Math.round(p[0]), Math.round(p[1]), 'f'); }
    stamp(c, sk(T), thaw ? 'n' : 'u');
    const Hm = L(); Hm.put(HAMMER, Math.round(tt[0] - 5), Math.round(tt[1] - 3 + (o.hamDy || 0))); if (!thaw) rime(Hm, Math.round(tt[0] - 5), Math.round(tt[0] + 5), 4, 0.6); stamp(c, Hm, '0'); }
  // ---- chimney and its flame
  const chx = bx - 5, chTop = by - 21;
  { const Fl = L(); if (o.flame) flame(Fl, chx, chTop - 1, o.flame, Math.min(3.4, 1.6 + o.flame * 0.14), o.fseed || 0); stamp(c, fr(Fl), thaw ? 'E' : 'b');
    const Ch = L(); for (let y = chTop; y <= by - 8; y++) for (let x = chx - 3; x <= chx + 3; x++) { const u = (x - chx) / 3.5; Ch.set(x, y, u < -0.6 ? '2' : u < 0 ? '3' : u < 0.5 ? '2' : '1'); }
    for (let x = chx - 4; x <= chx + 4; x++) { Ch.set(x, chTop, '4'); Ch.set(x, chTop + 1, x < chx ? '3' : '2'); }
    if (!thaw) put(Ch, [[chx - 4, chTop, 'FFfFF'], [chx - 3, chTop + 2, 'F'], [chx - 3, chTop + 3, 'f']]);
    stamp(c, Ch, '0'); }
  // ---- the furnace drum
  const D = L(), rx = 17, ry = 11.5;
  ell(D, bx, by, rx, ry, (x, y, nx, ny) => { const d = nx * 0.5 + ny * 0.85; let col = d > 0.42 ? '1' : d < -0.48 ? '3' : '2';
    if (d < -0.7 && nx > -0.75 && nx < -0.2) col = '4';
    if (Math.abs(nx - 0.2) < 0.035 || Math.abs(nx + 0.32) < 0.035) col = d > 0.2 ? '0' : '1';                         // plate seams
    if ((Math.abs(nx - 0.11) < 0.035 || Math.abs(nx + 0.23) < 0.035) && mod(y, 4) === 1) col = d < 0 ? '4' : '3';     // rivets
    if (Math.abs(nx + 0.66) < 0.07 || Math.abs(nx - 0.52) < 0.07) col = d < -0.3 ? 'Y' : d < 0.35 ? 'y' : 'z';        // bronze hoops
    return col; });
  if (!thaw) { rime(D, bx - 13, bx + 9, 7, 0.8, 2); for (const [x, n] of [[bx - 11, 3], [bx - 1, 2], [bx + 4, 4]]) for (let y = 0; y < H; y++) if (D.get(x, y) !== '.') { for (let i = 1; i <= n; i++) D.set(x, y + i, i === n ? 'f' : 'F'); break; } }
  stamp(c, D, '0');
  // fire door on the flank: bronze ring, fire behind a grate
  { const dcx = bx - 3, dcy = by + 2, Fd = L(), Rg = L();
    ell(Rg, dcx, dcy, 6.2, 6.2, (x, y, nx, ny) => nx + ny < -0.3 ? 'Y' : nx + ny > 0.6 ? 'z' : 'y'); stamp(c, Rg, 'z');
    ell(Fd, dcx, dcy, 4.6, 4.6, (x, y, nx, ny) => { const s = ny + 0.35 * Math.sin(x * 1.7 + (o.door || 0) * 2.3); return s > 0.45 ? 'F' : s > -0.05 ? 'f' : s > -0.6 ? 'B' : 'b'; });
    fr(Fd); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (Fd.get(x, y) !== '.') c.set(x, y, Fd.get(x, y));
    for (let y = dcy - 4; y <= dcy + 4; y++) for (const x of [dcx - 2, dcx + 2]) if (Fd.get(x, y) !== '.') c.set(x, y, '0');
    for (let x = dcx - 4; x <= dcx + 4; x++) if (Fd.get(x, dcy + 1) !== '.') c.set(x, dcy + 1, '0'); }
  // ---- near back leg, neck, head, near front leg
  drawLeg(bx - 13, 0, false);
  { const N = L(); limb(N, bx + 11, by - 2, hx - 5, hy + 2, 6.5, 6, tone(SKIN)); put(N, [[bx + 12, by - 5, 'f'], [bx + 13, by - 4, 'ff'], [bx + 9, by, 'f'], [bx + 15, by - 1, 'f']]);
    // belly plates on the throat
    stamp(c, sk(N), thaw ? 'n' : 'u');
    const Mn = L(); if (o.mane) { flame(Mn, bx + 6, by - 10, o.mane + 1, 1.7, 1 + (o.fseed || 0)); flame(Mn, bx + 11, by - 9 + Math.round(hd[1] / 2), o.mane + 2, 1.9, 2 + (o.fseed || 0)); flame(Mn, hx - 6, hy - 6, o.mane, 1.5, 3 + (o.fseed || 0)); } stamp(c, fr(Mn), thaw ? 'E' : 'b'); }
  drawLeg(bx + 12, 1, false);
  const hx0 = hx - 8, hy0 = hy - 6;
  { const Hd = L(); Hd.put(HEAD_TOP, hx0, hy0);
    if (jaw) { for (let i = 0; i < jaw + 1; i++) { Hd.put(P('Ubbbbbbbb'), hx0, hy0 + 8 + i); } Hd.put(HEAD_JAW, hx0 - (jaw > 2 ? 1 : 0), hy0 + 9 + jaw); }
    else { Hd.put(HEAD_LIP, hx0, hy0 + 8); Hd.put(HEAD_JAW, hx0, hy0 + 9); }
    if (!thaw) { rime(Hd, hx0 + 2, hx0 + 12, 3, 0.7); }
    stamp(c, sk(Hd), thaw ? 'n' : 'u');
    if (jaw) { const Mo = L(); for (let i = 0; i < jaw; i++) for (let x = 9; x <= 16 - (i === jaw - 1 ? 1 : 0); x++) Mo.set(hx0 + x, hy0 + 8 + i, (x + i) % 3 === 0 ? 'F' : i === 0 ? 'B' : 'f'); fr(Mo); c.put(Mo.grid(), 0, 0);
      put(c, [[hx0 + 10, hy0 + 8, '6'], [hx0 + 13, hy0 + 8, '6'], [hx0 + 16, hy0 + 8, '6']]); if (jaw > 1) put(c, [[hx0 + 11, hy0 + 7 + jaw, '6'], [hx0 + 14, hy0 + 7 + jaw, '6']]); }
    const E = EYES[o.eye || 'angry']; const Ey = L(); Ey.put(E, hx0 + 5, hy0 + 2 - (E.length > 4 ? 1 : 0)); if (thaw) tint(Ey, { u: 'n' }); c.put(Ey.grid(), 0, 0);
    if (o.cheek) put(c, [[hx0 + 10, hy0 + 6, thaw ? 'p' : 'f'], [hx0 + 11, hy0 + 6, thaw ? 'p' : 'f']]); }
  if (o.fx) o.fx(c, { bx, by, hx, hy, mouth: [hx0 + 14, hy0 + 9 + jaw], chim: [chx, chTop], tip: tt });
  return c.grid();
}
const sparks = (c, pts, cols = 'Ff6') => pts.forEach(([x, y], i) => c.set(x, y, cols[i % cols.length]));

// ------------------------------------------------------------------ frames
const idle = f => forge({ dy: f, head: [0, f], flame: 9 + f, fseed: f, door: f, mane: 4, tail: [[3, 41 + f], [7, 24 + f]] });
const move = [0, 1, 2, 3].map(i => forge({ legs: i, dy: i % 2 ? 0 : -1, head: [i % 2, i % 2 ? 0 : -1], flame: 8 + (i % 2), fseed: i, door: i % 2, mane: 4, tail: [[3, 41], [7 + (i % 2 ? 1 : -1), 24 + (i > 1 ? 1 : 0)]] }));
// tell1 (Hammer Ring wind-up): tail arched high over the back, hammer overhead, eyes wide. Frame 2 flashes.
const tell1 = f => forge({ dy: 1, head: [1, 2], eye: 'wide', legs: 'brace', flame: 4, door: f, mane: 2, tail: [[-4, 16], [13, 7 - f]],
  fx: (c, g) => { if (f) { star(c, 22, 3); star(c, 4, 9, 'Y'); sparks(c, [[10, 1], [24, 9], [2, 4], [19, 12]], 'LL'); } else sparks(c, [[21, 4], [5, 10]], 'YL'); } });
// atk1: the hammer comes down on the floor behind it; grit and cold sparks jump
const atk1 = f => forge({ dy: f ? 0 : 1, head: [0, -2], eye: 'angry', legs: 'brace', flame: 7, door: 1, mane: 3, jaw: 1, tail: [[0, 36], [7, 52]], hamDy: 0,
  fx: c => { sparks(c, f ? [[0, 47], [15, 46], [2, 44], [14, 50], [1, 58], [13, 58], [17, 54]] : [[1, 48], [13, 47], [3, 45], [0, 56], [14, 56]], f ? 'Ff6' : '6FL');
    put(c, f ? [[0, 57, '55'], [12, 57, '555'], [16, 56, '5']] : [[1, 57, '6'], [12, 57, '66']]); if (!f) { star(c, 14, 49); star(c, 0, 50, 'F'); } } });
// tell2 (Pour wind-up): rears the head up and back, throat swollen, light leaking between the teeth
const tell2 = f => forge({ dx: -1, head: [-4, -8 - f], eye: 'wide', flame: 9 + f * 2, fseed: f, door: f, mane: 4, cheek: true, jaw: f ? 1 : 0, tail: [[3, 44], [8, 30]],
  fx: (c, g) => { if (f) { star(c, g.hx + 9, g.hy - 9); sparks(c, [[g.hx + 12, g.hy + 1], [g.hx + 13, g.hy - 4], [g.hx - 11, g.hy - 7]], 'LLL'); } put(c, [[g.hx + 2, g.hy + 3, 'ff'], [g.hx + 5, g.hy + 3, 'F']]); } });
// atk2: head down and forward, jaw wide, a rope of blue bronze pours onto the lane ahead
const atk2 = f => forge({ dx: 0, dy: 1, head: [2, 6], jaw: 4, eye: 'angry', legs: 'brace', flame: 4, door: 1, mane: 2, tail: [[4, 36], [3, 22]],
  fx: (c, g) => { const [mx, my] = g.mouth; for (let y = my - 3; y <= 57; y++) { const x = mx - 1 + Math.round(Math.min(2, (y - my + 3) * 0.25)); const w = y > 54 ? 3 : 2; for (let k = -w; k <= w; k++) c.set(x + k, y, Math.abs(k) === w ? 'b' : Math.abs(k) === w - 1 ? 'B' : ((y + f * 2) % 4 < 2 ? 'F' : 'f')); }
    const sx = mx + 1; put(c, f ? [[sx - 6, 58, 'bBBffffBBBb'], [sx - 4, 59, 'bBBBBBb'], [sx - 7, 55, 'f'], [sx + 6, 54, 'f'], [sx + 7, 57, 'B']] : [[sx - 5, 58, 'bBBfffBBb'], [sx - 3, 59, 'bBBBb'], [sx - 6, 56, 'f'], [sx + 6, 55, 'f']]); } });
// tell3 (Spark Rain wind-up): crouched, legs braced, the chimney glowing white and sucking sparks in
const tell3 = f => forge({ dy: 3, head: [0, 1], eye: 'wide', legs: 'brace', flame: 3, door: f, mane: 2, tail: [[4, 48], [9, 38]],
  fx: (c, g) => { const [x, y] = g.chim; put(c, [[x - 3, y - 2, f ? '6L6L6L6' : 'F6F6F6F'], [x - 2, y - 3, f ? 'L666L' : 'fF6Ff']]); sparks(c, f ? [[x - 9, y - 8], [x + 8, y - 9], [x, y - 12], [x - 6, y - 14], [x + 6, y - 15], [x + 12, y - 4], [x - 13, y - 3]] : [[x - 11, y - 10], [x + 10, y - 11], [x + 1, y - 15], [x - 7, y - 17], [x + 7, y - 18]], f ? 'L6L' : 'fF');
    if (f) { star(c, x, y - 8); } } });
// atk3: the chimney erupts: a column of blue fire and a fountain of sparks
const atk3 = f => forge({ dy: 4, head: [1, 2], eye: 'shut', legs: 'brace', flame: 16 + f * 2, fseed: f + 3, door: 1, mane: 4, jaw: 1, tail: [[4, 50], [10, 42]],
  fx: (c, g) => { const [x, y] = g.chim; sparks(c, f ? [[x - 12, y - 14], [x + 11, y - 16], [x - 18, y - 6], [x + 18, y - 8], [x - 8, y - 20], [x + 9, y - 22], [x + 24, y - 14], [x - 22, y - 13], [x + 30, y - 6], [x + 15, y - 2], [x - 15, y + 2]]
      : [[x - 9, y - 10], [x + 8, y - 12], [x - 14, y - 4], [x + 14, y - 5], [x - 5, y - 16], [x + 6, y - 18], [x + 19, y - 10], [x - 18, y - 9]], 'F6fL');
    if (f) { star(c, x + 20, y - 18, 'f', 'F'); star(c, x - 16, y - 18, 'f', 'F'); } } });
const hurt = forge({ dx: -2, dy: 1, head: [-3, -3], eye: 'shut', jaw: 2, flame: 2, legs: 'brace', tail: [[2, 46], [5, 33]],
  fx: (c, g) => { star(c, g.hx + 9, g.hy - 10); star(c, 8, 12, 'Y'); sparks(c, [[g.hx + 12, g.hy + 8], [g.hx - 12, g.hy - 10], [20, 8], [28, 11]], '6F'); put(c, [[24, 10, '5'], [23, 8, '55'], [25, 6, '5']]); } });
// phase: rears, every fire flares at once, frost bursts off the iron
const phase = f => forge({ dy: -1 - f, head: [-2, -6 - f], jaw: 3, eye: 'glow', legs: 'brace', flame: 14 + f * 4, fseed: f * 2, door: 1, mane: 6 + f, tail: [[-3, 22], [10, 12 - f]],
  fx: (c, g) => { const Fl = L(); flame(Fl, g.bx - 14, g.by - 8, 6 + f * 2, 2, 5); flame(Fl, g.bx + 2, g.by - 12, 5 + f * 2, 1.8, 6); flame(Fl, g.bx - 3, g.by + 7, 4 + f, 3, 7 + f); stamp(c, Fl, 'b');
    sparks(c, f ? [[2, 30], [61, 22], [58, 48], [3, 50], [40, 4], [12, 2], [54, 8], [62, 36], [0, 40]] : [[5, 32], [59, 26], [56, 46], [6, 48], [38, 8], [14, 6]], 'F6f');
    if (f) { star(c, 56, 14, 'f', 'F'); star(c, 3, 22, 'f', 'F'); star(c, 60, 44, 'f', 'F'); } } });
// dead: thawed. Lying down with its legs folded, chin on the floor, a small warm fire in the door and a lazy curl of smoke.
const dead = f => forge({ thaw: true, dy: 8, head: [3, 6], eye: f ? 'shut' : 'happy', legs: 'tuck', flame: 0, door: f, tail: [[2, 52], [10, 50]], hamDy: 2, cheek: true,
  fx: (c, g) => { const [x, y] = g.chim; put(c, f ? [[x - 1, y - 3, '55'], [x, y - 6, '56'], [x + 2, y - 9, '5'], [x + 1, y - 12, '6']] : [[x, y - 2, '55'], [x - 1, y - 5, '65'], [x + 1, y - 8, '5'], [x + 3, y - 11, '6']]);
    put(c, f ? [[g.hx + 11, g.hy - 4, 'Y'], [6, 40, 'o']] : [[g.hx + 12, g.hy - 6, 'L'], [5, 42, 'Y']]); } });

export const BOSS = {
  coldforge: prop(64, 64, 32, 58, null, {
    idle: anim(420, [idle(0), idle(1)]),
    move: anim(150, move),
    tell1: anim(120, [tell1(0), tell1(1)]),
    atk1: anim(100, [atk1(0), atk1(1)], { loop: false }),
    tell2: anim(120, [tell2(0), tell2(1)]),
    atk2: anim(100, [atk2(0), atk2(1)]),
    tell3: anim(120, [tell3(0), tell3(1)]),
    atk3: anim(90, [atk3(0), atk3(1)]),
    hurt: anim(0, [hurt]),
    phase: anim(200, [phase(0), phase(1)]),
    dead: anim(700, [dead(0), dead(0), dead(1)]),
  }),
};
