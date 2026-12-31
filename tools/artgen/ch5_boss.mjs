// MOURNSAIL, Bellkeeper of the Second Bell: a great albatross whose wings are slack rust sails on spars. Grey and white, rimed.
// 64x64 cell, feet anchor (32,58), drawn three-quarters toward the RIGHT (the engine mirrors). The `dead` pose is thawed: warm cream,
// wings furled tidy, settled on the deck like a nesting bird with its eyes shut happy.
// Anims: idle, move, tell1/atk1 (Wing Gust: wings hauled up and back, then beaten down), tell2/atk2 (Dive: crouch and look up, then the swoop),
//        tell3/atk3 (Feather Darts: wings spread flat with seven lit quills, then flicked), hurt, phase, dead, shadow (ground shadow while airborne).
import { Cv, P, PW, ell, ball, stamp, anim, rnd, mod, prop, put, seg, limb, tone, poly, star, tint, rime, icicle } from './c45lib.mjs';
const W = 64, H = 64, GY = 56;
const L = () => new Cv(W, H);

const HEAD = PW(17, `
  .....444444......
  ...4455555544....
  ..455666666554...
  .45666666666655..
  .566662666266554.
  56662266666226554
  66626066666062654
  66660066666006554
  5666446tTTTt46554
  5566666tTTTTt5544
  .556666ntTTTtt544
  .5556666ntTTTtn4.
  ..5555555ntTTtn..
  ...444444.ntTton.
  ..........ntoRn..
  ..........nRRn...
  ...........nn....`);
// head with the beak thrown open in a cry
const HEAD_OPEN = PW(17, `
  .....444444......
  ...4455555544....
  ..455666666554...
  .45666666666655..
  .566662666266554.
  56662266666226554
  66666666666666654
  66622266622266554
  5666446nTTTTn6554
  55666666nTTTTtn44
  .5566666nxXXXxn4.
  .55566666nxXxn...
  ..5555555ntTtn...
  ...444444.ntton..
  ...........nnn...
  .................
  .................`);
const sub = (g, y, x, str) => g.map((r, j) => j === y ? r.slice(0, x) + str + r.slice(x + str.length) : r);
const eyes = rows => rows.reduce((g, t, k) => sub(g, 4 + k, 3, t), HEAD);
// eye variants are patched over rows 4..7, columns 3..13 of HEAD
const HEADS = {
  sad: HEAD,
  wide: eyes(['62266666226', '26026662062', '26626662662', '62266666226']),
  angry: eyes(['22666666622', '66226662266', '60066666006', '60066666006']),
  shut: eyes(['66626662666', '62266666226', '66666666666', '62226662226']),
  happy: eyes(['66666666666', '66266666266', '62626662626', '66666666666']),
  open: HEAD_OPEN,
};
const FOOT = PW(5, `
  .yYy.
  yYYYy`);

// one sail wing. side -1 left / +1 right; (sx,sy) shoulder; ang degrees above horizontal; len spar length; drop sail depth; seed for folds
function wing(c, side, sx, sy, ang, len, drop, o = {}) {
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), tx = sx + side * ca * len, ty = sy - sa * len, seed = o.seed || 0;
  const S = L(), n = o.furl ? -1 : Math.ceil(len * 2);
  if (o.furl) limb(S, sx + side, sy + 2, tx + side, ty + 2, 2.6, 2.2, (x, y, t, lit) => (Math.round(t * len) % 5 === 2 ? 'T' : lit > 0.3 ? 'n' : lit < -0.3 ? 'R' : 'r'));
  for (let i = 0; i <= n; i++) { const t = i / n, px = sx + side * ca * len * t, py = sy - sa * len * t;
    let d = drop * (0.84 + 0.16 * Math.sin(t * Math.PI * 0.9 + 0.3)) * Math.min(1, t / 0.1 + 0.3);
    d += 1.3 * Math.sin(t * len * 0.9 + seed) + (rnd(i >> 1, seed, 3) < 0.25 ? 1 : 0);
    for (let k = 1; k <= d; k++) { const v = k / d, fold = Math.sin(t * len * 0.55 + v * 0.9 + seed * 1.3 + (side > 0 ? 1.1 : 0));
      let col = fold > 0.5 ? 'R' : fold < -0.6 ? 'n' : 'r';
      if (k > d - 1) col = 'n';
      if (o.billow) { S.set(Math.round(px + side * o.billow * Math.sin(v * Math.PI) * 2), Math.round(py + k), col); }
      S.set(Math.round(px), Math.round(py + k), col); } }
  // a patch
  if (!o.noPatch && drop > 8) { const t = 0.55, px = Math.round(sx + side * ca * len * t), py = Math.round(sy - sa * len * t + drop * 0.45); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (S.get(px + i, py + j) !== '.') S.set(px + i, py + j, (i + j) % 3 === 0 ? 'n' : 'd'); }
  if (o.thaw) tint(S, { r: 'R', R: 'o', n: 'r' });
  stamp(c, S, 'n');
  // primaries past the yardarm
  const Fe = L(); for (let k = 0; k < 3; k++) { const fa = a - (0.35 + k * 0.38) * 1, fl = 7 - k; limb(Fe, tx - side * ca * (1 + k * 2.5), ty + sa * (1 + k * 2.5) + k, tx - side * ca * (1 + k * 2.5) + side * Math.cos(fa) * fl, ty + sa * (1 + k * 2.5) + k - Math.sin(fa) * fl, 1.3, 0.7, (x, y, t, lit) => lit > 0.2 ? '3' : (o.thaw ? '5' : '4')); }
  if (o.quills) for (let k = 0; k < 3; k++) { const fa = a - (0.35 + k * 0.38), fl = 7 - k; Fe.set(Math.round(tx - side * ca * (1 + k * 2.5) + side * Math.cos(fa) * fl), Math.round(ty + sa * (1 + k * 2.5) + k - Math.sin(fa) * fl), 'L'); }
  stamp(c, Fe, o.thaw ? 'N' : '1');
  // the spar
  const Sp = L(); limb(Sp, sx, sy, tx, ty, 1.5, 1.2, (x, y, t, lit) => lit < -0.1 ? (o.thaw || rnd(x, y, 9) < 0.35 ? 't' : 'F') : lit > 0.45 ? 'w' : 'M');
  for (let i = 1; i < 5; i++) { const t = i / 5; Sp.set(Math.round(sx + side * ca * len * t), Math.round(sy - sa * len * t + 1), 'T'); }
  stamp(c, Sp, 'n');
  return [tx, ty];
}

// ------------------------------------------------------------------ pose composer
// o: dx, dy (body), hd [dx,dy] head offset, eye, wl / wr = [ang, len, drop] per wing, wfront (wings drawn over the body), billow, quills,
//    legs ('stand' | 'none' | 'tuck' | 'dangle'), squat (body ry), beak 'open', thaw, fx(c, g)
function bird(o = {}) {
  const c = L(), cx = 32 + (o.dx || 0), by = 39 + (o.dy || 0), ry = o.squat || 14.5, rx = 13, hd = o.hd || [0, 0], hx = cx + 1 + hd[0], hy = by - ry - 5 + hd[1], thaw = !!o.thaw;
  const wl = o.wl || [-38, 22, 13], wr = o.wr || [-38, 22, 13], shY = by - ry + 6;
  const wings = () => { const a = wing(c, -1, cx - 8, shY, wl[0], wl[1], wl[2], { seed: 1, thaw, billow: o.billow, quills: o.quills, furl: o.furl }); const b = wing(c, 1, cx + 8, shY, wr[0], wr[1], wr[2], { seed: 2, thaw, billow: o.billow, quills: o.quills, furl: o.furl }); return [a, b]; };
  let tips = null;
  if (!o.wfront) tips = wings();
  // tail wedge
  { const T = L(); poly(T, [[cx - 5, by + ry - 4], [cx + 5, by + ry - 4], [cx + 2, by + ry + 3], [cx - 2, by + ry + 3]], (x, y) => x < cx ? '4' : '3'); stamp(c, thaw ? tint(T, { 4: 't', 3: 'V' }) : T, thaw ? 'n' : '1'); }
  // legs and feet
  if (o.legs !== 'none') { const Lg = L(), tuck = o.legs === 'tuck', dang = o.legs === 'dangle';
    for (const fx of [cx - 5, cx + 4]) { if (!tuck) { Lg.rect(fx, by + ry - 2, 2, dang ? 4 : GY - (by + ry) + 1, 'y'); Lg.set(fx, by + ry - 1, 'Y'); } Lg.put(FOOT, fx - 2 + (fx > cx ? 1 : 0), (dang ? by + ry + 2 : GY - 1)); }
    stamp(c, Lg, 'z'); }
  // body
  { const B = L(); ell(B, cx, by, rx, ry, (x, y, nx, ny) => { const d = nx * 0.5 + ny * 0.8; if (Math.abs(nx) > 0.7) return nx > 0 ? '2' : '3'; return d > 0.5 ? '4' : d < -0.3 ? '6' : '5'; });
    for (const [fx, fy] of [[-4, -3], [2, -1], [-2, 3], [5, 3], [-6, 5], [1, 7], [-3, 9]]) if (Math.abs(fy) < ry - 3) put(B, [[cx + fx - 1, by + fy, '4.4'], [cx + fx, by + fy + 1, '4']]);
    if (!thaw) put(B, [[cx - 6, by - ry + 2, 'F'], [cx - 7, by - ry + 4, 'Ff'], [cx + 4, by - ry + 1, 'F']]);
    stamp(c, thaw ? tint(B, { 5: '6', 4: 'T', 3: 't', 2: 'V' }) : B, thaw ? 'n' : '1'); }
  if (o.wfront) tips = wings();
  // head
  { const Hd = L(), g = HEADS[o.beak === 'open' ? 'open' : (o.eye || 'sad')]; Hd.put(g, hx - 8, hy - 7);
    if (!thaw) rime(Hd, hx - 6, hx + 3, 5, 0.75);
    if (thaw) { tint(Hd, { 5: '6', 4: 'T', 2: 'W' }); put(Hd, [[hx - 7, hy + 1, 'pp'], [hx + 5, hy + 1, 'pp']]); }
    stamp(c, Hd, thaw ? 'n' : '1'); }
  if (o.fx) o.fx(c, { cx, by, hx, hy, tips, shY });
  return c.grid();
}
const dots = (c, pts, cols = '6F5') => pts.forEach(([x, y], i) => c.set(x, y, cols[i % cols.length]));
const puff = (c, x, y, r) => { const Pf = L(); ball(Pf, x, y, r, r * 0.8, ['4', '5', '6']); stamp(c, Pf, '3'); };
// a loose feather at (x,y), angle index k
const feather = (c, x, y, k, col = '6') => { const d = [[1, 2], [0, 3], [-1, 2], [2, 1], [-2, 1], [1, 3], [-1, 3]][k % 7]; c.line(x, y, x + d[0] * 2, y + d[1] * 2, col); c.set(x + d[0] * 2, y + d[1] * 2, 'F'); c.set(x, y, '4'); };

// ------------------------------------------------------------------ frames
// idle: sails hanging half open behind it like a cloak
const idle = f => bird({ dy: f, wl: [-36 + f * 3, 23, 15], wr: [-36 + f * 3, 23, 15] });
const move = [0, 1, 2, 3].map(i => { const up = [38, 12, -18, 10][i]; return bird({ dy: [-3, -2, -1, -2][i], legs: 'dangle', wl: [up, 22, 16], wr: [up, 22, 16], hd: [0, i === 2 ? 1 : 0] }); });
// tell1 (Wing Gust wind-up): wings hauled high and back, chest out, eyes wide
const tell1 = f => bird({ dy: -1 - f, hd: [-1, -1], eye: 'wide', wl: [56 + f * 5, 24, 16], wr: [56 + f * 5, 24, 16],
  fx: (c, g) => { if (f) { star(c, g.tips[0][0] + 2, g.tips[0][1] - 2); star(c, g.tips[1][0] - 2, g.tips[1][1] - 2); dots(c, [[4, 30], [59, 30], [32, 3], [20, 6], [44, 6]], 'LLL'); } else dots(c, [[g.tips[0][0], g.tips[0][1] - 3], [g.tips[1][0], g.tips[1][1] - 3]], 'YY'); } });
// atk1: both sails beaten down and forward; the gust goes out along the deck
const atk1 = f => bird({ dy: 2, hd: [1, 2], eye: 'angry', wl: [-26 - f * 8, 23, 17], wr: [-26 - f * 8, 23, 17], wfront: true, billow: 1,
  fx: c => { const rows = f ? [[0, 46, 7], [56, 48, 7], [2, 54, 9], [52, 56, 10], [0, 61, 12], [50, 62, 12], [22, 63, 18]] : [[2, 48, 5], [56, 46, 5], [4, 56, 7], [54, 54, 7], [6, 61, 8], [48, 61, 9]];
    for (const [x, y, n] of rows) for (let i = 0; i < n; i++) c.set(x + i, y + (i % 4 === 3 ? 1 : 0), i % 3 === 2 ? 'F' : '6'); } });
// tell2 (Dive wind-up): crouched, wings half open; second frame springs up
const tell2 = f => bird({ dy: f ? -3 : 4, squat: f ? 14.5 : 11.5, hd: [-1, f ? -3 : -1], eye: 'wide', wl: [f ? 48 : 16, 22, 12], wr: [f ? 48 : 16, 22, 12], legs: f ? 'dangle' : 'stand',
  fx: (c, g) => { if (f) { dots(c, [[20, 60], [44, 60], [32, 62], [14, 58], [50, 58]], '556'); star(c, g.hx, g.hy - 12); } else dots(c, [[g.hx - 11, g.hy - 9], [g.hx + 11, g.hy - 9]], 'LL'); } });
// atk2: the swoop. Wings swept hard back and taut, head and beak leading
const atk2 = f => bird({ dy: 3, squat: 10, hd: [3, 9], eye: 'angry', wl: [40 + f * 4, 26, 7], wr: [40 + f * 4, 26, 7], legs: 'tuck',
  fx: c => { const st = f ? [[14, 2, 6], [48, 4, 7], [22, 0, 4], [40, 0, 5], [5, 14, 5], [57, 16, 6]] : [[16, 4, 5], [46, 2, 6], [24, 0, 3], [7, 16, 4], [55, 14, 5]];
    for (const [x, y, n] of st) for (let i = 0; i < n; i++) c.set(x, y + i, i === n - 1 ? 'F' : '6'); } });
// tell3 (Feather Darts wind-up): wings laid out flat and wide, seven quills lit along the edges
const tell3 = f => bird({ dy: -1, hd: [0, 1], eye: 'angry', wl: [6, 21, 18], wr: [6, 21, 18], quills: true,
  fx: (c, g) => { const pts = [[4, 52], [11, 54], [18, 53], [32, 15 - f], [45, 53], [52, 54], [59, 52]]; pts.forEach(([x, y], i) => { if (i === 3) { star(c, x, y - 7, 'L'); return; } if (f) star(c, x, y, i % 2 ? 'L' : 'Y'); else c.set(x, y, 'L'); }); } });
// atk3: wings flicked forward, the seven darts away in a fan
const atk3 = f => bird({ dy: 1, hd: [1, 2], eye: 'angry', wl: [-16, 22, 16], wr: [-16, 22, 16], wfront: true,
  fx: c => { const r = f ? 9 : 4; [-66, -44, -22, 0, 22, 44, 66].forEach((deg, i) => { const a = (90 + deg) * Math.PI / 180, x = Math.round(32 + Math.cos(a) * (22 + r)), y = Math.round(52 + Math.sin(a) * (3 + r * 0.9)); const dx = Math.round(Math.cos(a) * 3), dy = Math.round(Math.sin(a) * 3);
      c.line(x - dx, y - dy, x, y, '6'); c.set(x, y, 'L'); c.set(x - dx, y - dy, 'F'); }); } });
const hurt = bird({ dx: -1, dy: 1, hd: [-3, -1], eye: 'shut', wl: [30, 22, 12], wr: [-44, 22, 12],
  fx: (c, g) => { feather(c, 8, 12, 0); feather(c, 52, 8, 2, '5'); feather(c, 50, 54, 4); feather(c, 12, 52, 5, '5'); star(c, g.hx + 11, g.hy - 9); star(c, 6, 34, 'Y'); } });
// phase: wings straight up, head back in a long cry, fog boiling up off the deck
const phase = f => bird({ dy: -2 - f, hd: [0, -2], beak: 'open', wl: [70, 25, 15], wr: [70, 25, 15], legs: 'dangle',
  fx: (c, g) => { puff(c, 6, 58, 3 + f); puff(c, 16, 60, 3); puff(c, 48, 60, 3); puff(c, 58, 58, 3 + f); puff(c, 30, 61, 2 + f); if (f) { puff(c, 2, 50, 2); puff(c, 62, 50, 2); puff(c, 40, 62, 2); }
    dots(c, f ? [[4, 24], [60, 26], [8, 42], [56, 44], [26, 1], [38, 1], [1, 36], [62, 38]] : [[6, 28], [58, 30], [10, 44], [54, 46]], 'F6f'); if (f) { star(c, g.hx + 9, g.hy + 8, 'F', '6'); star(c, 5, 14, 'f', 'F'); star(c, 58, 16, 'f', 'F'); } } });
// dead: thawed. Settled on the deck, sails furled along its sides, eyes shut in a small smile.
const dead = f => bird({ thaw: true, dy: 6 + f, squat: 11, hd: [0, 2 + f], eye: 'happy', wl: [-66, 17, 0], wr: [-66, 17, 0], furl: true, wfront: true, legs: 'tuck',
  fx: (c, g) => { put(c, f ? [[g.hx + 11, g.hy - 8, 'L'], [10, 36, 'q'], [54, 40, 'q']] : [[g.hx + 12, g.hy - 10, 'Y'], [9, 34, 'q'], [55, 42, 'q']]); } });
// ground shadow while it is in the air: a wide wing shape (the engine may draw it with alpha)
const shadow = (() => { const c = L(); ell(c, 32, 55, 7, 3.2, '1'); poly(c, [[26, 53], [4, 50], [1, 53], [8, 57], [26, 58]], '1'); poly(c, [[38, 53], [60, 50], [63, 53], [56, 57], [38, 58]], '1'); poly(c, [[30, 57], [34, 57], [33, 61], [31, 61]], '1'); put(c, [[31, 50, '11'], [31, 51, '11']]); return c.grid(); })();

export const BOSS = {
  mournsail: prop(64, 64, 32, 58, null, {
    idle: anim(480, [idle(0), idle(1)]),
    move: anim(140, move),
    tell1: anim(130, [tell1(0), tell1(1)]),
    atk1: anim(100, [atk1(0), atk1(1)], { loop: false }),
    tell2: anim(150, [tell2(0), tell2(1)]),
    atk2: anim(90, [atk2(0), atk2(1)]),
    tell3: anim(130, [tell3(0), tell3(1)]),
    atk3: anim(100, [atk3(0), atk3(1)], { loop: false }),
    hurt: anim(0, [hurt]),
    phase: anim(220, [phase(0), phase(1)]),
    dead: anim(800, [dead(0), dead(1)]),
    shadow: anim(0, [shadow]),
  }),
};
