// Chapter 6 Bellkeeper: OLD FATHOM. 80x72 cell, anchor (40,66), seen from the front and above (head toward the camera).
// An island of a turtle: slate shell with a warm-stone rim like terraces, two stubs of ruin on its back, and the First Bell grown
// into the crown, rimed over an ember core. Anims: idle, move, tell1/atk1 (Toll), tell2/atk2 (Frost Breath), tell3/atk3 (Flipper Sweep,
// the flipper on the sprite's RIGHT), hurt, phase, dead (thawed and smiling, the bell relit).
import { Cv, P, ell, stamp, anim, still, rnd, prop, shear } from './envlib.mjs';
import { M, mdisc, mell, mrect, mline, mget, mset, shade, fill, rime, clone, blit, put } from './ch6_lib.mjs';

const W = 80, H = 72, SKIN = ['c', 'H', 'J'];
const FLIP = {      // [shoulder dx, shoulder y, tip dx, tip y, fatness]
  rest: [19, 50, 34, 61, 1], fwd: [19, 51, 30, 65, 1], back: [20, 49, 36, 55, 1], up: [21, 44, 35, 13, 1.1], slam: [18, 54, 36, 62, 1.4], limp: [19, 52, 35, 63, 1.1],
};

function flipper(c, s, pose, frost, by) {
  const [sx, sy, tx, ty, fat] = FLIP[pose], m = M(W, H), move = pose === 'up' ? 0 : by;
  mline(m, 40 + s * sx, sy + move, 40 + s * tx, ty + (pose === 'up' ? 0 : 0), t => (2.4 + 2.7 * Math.sin(Math.PI * Math.pow(t, 0.8))) * fat);
  const L = new Cv(W, H); shade(L, m, SKIN);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L.a[y][x] === 'H' && rnd(x, y, 7) < 0.13) L.a[y][x] = 'c';
  if (frost) rime(L, (x, y) => rnd(x, y, 17) < 0.7);
  stamp(c, L, 'k');
}
function backFlipper(c, s, by, frost) {
  const m = M(W, H); mline(m, 40 + s * 24, 37 + by, 40 + s * 34, 30 + by, t => 2.6 - t * 0.9);
  const L = new Cv(W, H); shade(L, m, SKIN); if (frost) rime(L, (x, y) => rnd(x, y, 19) < 0.6); stamp(c, L, 'k');
}

// ---- the bell on its own canvas (32x34, base centre 16,31); tilt is applied by shearing
function bellPart(o) {
  const { glow = 1, lit = false, cold = false } = o, c = new Cv(32, 34), cx = 15.5, L = new Cv(32, 34);
  const hw = y => y < 9 ? 0 : y < 14 ? 6.4 + Math.sqrt((y - 9) / 5) * 3.0 : y < 24 ? 9.4 + (y - 14) * 0.08 : 10.2 + ((y - 24) / 7) ** 1.4 * 4.3;
  for (let y = 9; y <= 31; y++) for (let x = 0; x < 32; x++) { const nx = (x - cx) / hw(y); if (Math.abs(nx) > 1) continue;
    let k = nx < -0.8 ? 'y' : nx < -0.48 ? 'Y' : nx < -0.3 ? 'L' : nx < 0.3 ? 'Y' : nx < 0.72 ? 'y' : 'z';
    if (y === 15 || y === 26 || y === 29) k = k === 'L' ? 'Y' : k === 'Y' ? 'y' : 'z';
    L.set(x, y, k); }
  for (let i = 0; i < 7; i++) L.set(Math.round(cx - 9 + i * 3), 27, lit ? '6' : 'L');                       // seven studs
  put(L, [[12, 3, 'yYYYYYYy'], [11, 4, 'yYzzzzzzyz'], [11, 5, 'yY.yYy..yz'], [11, 6, 'yY.yYy..yz'], [11, 7, 'yY.yYy..yz'], [10, 8, 'yLYYYYYYyyzz']]);
  const r = (lit ? 4.4 : 3.0) + glow * 0.9, hot = cold ? ['6', 'F', 'f', 'B'] : ['6', 'L', lit ? 'L' : 'o', 'E'];
  if (!lit) for (let y = 3; y <= 31; y++) for (let x = 0; x < 32; x++) { const k = L.get(x, y); if (k === '.') continue;
    const edge = 27 + Math.round(Math.sin(x * 1.3) * 1.3 + rnd(x, 1, 5) * 1.8); if (y > edge) continue;
    const nx = (x - cx) / Math.max(1, hw(Math.max(9, y)));
    L.set(x, y, y > edge - 1 ? 'B' : k === 'z' ? 'b' : nx > 0.4 ? 'B' : nx < -0.28 && nx > -0.62 ? 'F' : (rnd(x, y, 6) < 0.08 ? 'F' : 'f')); }
  for (let y = 10; y <= 29; y++) for (let x = 2; x < 30; x++) { if (L.get(x, y) === '.') continue; const d = Math.hypot(x - cx, (y - 20) / 1.2);
    if (d < r * 0.4) L.set(x, y, hot[0]); else if (d < r * 0.72) L.set(x, y, hot[1]); else if (d < r) L.set(x, y, hot[2]); else if (d < r + 1.1 && !lit) L.set(x, y, hot[3]); else if (d < r + 2.1 && !lit) L.set(x, y, 'B'); }
  if (!lit) put(L, [[4, 31, 'F'], [4, 32, 'f'], [26, 31, 'f'], [26, 32, 'B'], [9, 32, 'F']]);
  stamp(c, L, lit ? 'z' : 'u');
  return c.grid();
}

function fathom(o = {}) {
  const { bob = 0, fl = 'rest', fr = 'rest', head = {}, bell = {}, frost = true, warm = false, fx = {} } = o;
  const { dx: hdx = 0, dy: hdy = 0, eyes = 'glow', mouth = 'shut', puff = 0 } = head;
  const c = new Cv(W, H), by = bob, SH = warm ? ['2', 'N', 'V'] : ['1', '2', '3'];
  backFlipper(c, -1, by, frost); backFlipper(c, 1, by, frost);
  flipper(c, -1, fl, frost, by); flipper(c, 1, fr, frost, by);

  // ---------------- shell: bevelled scutes (a centre row, staggered side rows) inside a rim of warm-stone marginals
  const scx = 40, scy = 35 + by, rx = 27, ry = 19, m = M(W, H); mell(m, scx, scy, rx, ry);
  const S = new Cv(W, H), RAMP = warm ? ['a', '2', 'N', 'V', 'T'] : ['0', '1', '2', '3', '4'];
  const sid = (x, y) => { const nx = (x - scx) / rx, ny = (y - scy) / ry; if (nx * nx + ny * ny > 1.02) return -1;
    const ix = (x - scx) / (rx - 4.4), iy = (y - (scy - 1.2)) / (ry - 4.4); if (ix * ix + iy * iy > 1) return 100;
    const ax = Math.abs(x - scx), arc = 8.5 + 3 * (1 - ny * ny);
    if (ax < arc) return 10 + Math.floor((y - scy + 13.5) / 9);
    return (x < scx ? 20 : 30) + Math.floor((y - scy + 18 + (ax - arc) * 0.22) / 9); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (m[y][x]) {
    const nx = (x - scx) / rx, ny = (y - scy) / ry, d = nx * 0.55 + ny * 0.83, id = sid(x, y);
    const tone = d < -0.38 ? 3 : d > 0.5 ? 1 : 2;
    if (id === 100) {      // marginal scutes: the terraces of the island
      const u = (Math.atan2(ny, nx) + Math.PI) / (Math.PI * 2) * 26 + 0.5, edge = Math.abs(u % 1) < 0.16, inner = sid(x - Math.sign(nx || 1), y) !== 100 || sid(x, y - Math.sign(ny || 1)) !== 100;
      S.set(x, y, edge || inner ? (warm ? 'a' : '1') : tone === 3 ? 'V' : tone === 1 ? (warm ? '2' : '2') : 'N'); continue; }
    const seam = (sid(x + 1, y) !== id && sid(x + 1, y) !== -1) || (sid(x, y + 1) !== id && sid(x, y + 1) !== -1);
    const lip = sid(x - 1, y) !== id || sid(x, y - 1) !== id;
    S.set(x, y, seam ? RAMP[tone - 1] : lip ? ((frost && tone === 3) ? 'f' : (frost && tone === 2 && ny < 0.1 && rnd(x, y, 3) < 0.6) ? 'D' : RAMP[tone + 1]) : RAMP[tone]);
  }
  // barnacles and two stubs of ruin on its back
  put(S, [[21, 32 + by, '3'], [20, 33 + by, '303'], [21, 34 + by, '3'], [58, 39 + by, '3'], [57, 40 + by, '303'], [58, 41 + by, '2'], [31, 47 + by, '3'], [30, 48 + by, '303'],
    [21, 22 + by, 'aTa'], [21, 23 + by, 'aVa'], [21, 24 + by, 'aVa'], [20, 25 + by, 'aTVNa'], [20, 26 + by, 'aaaaa'],
    [56, 20 + by, 'a.a'], [56, 21 + by, 'aTa'], [56, 22 + by, 'aVa'], [56, 23 + by, 'aVa'], [55, 24 + by, 'aTVNa'], [55, 25 + by, 'aaaaa']]);
  if (warm) put(S, [[20, 36 + by, 'O'], [21, 37 + by, 'OO'], [58, 31 + by, 'OO'], [59, 32 + by, 'O'], [47, 46 + by, 'O'], [34, 22 + by, 'O'], [35, 23 + by, 'O']]);
  if (frost) {    // a cap of rime over the top of the dome
    for (let x = 0; x < W; x++) { let y0 = -1; for (let y = 0; y < H; y++) if (S.a[y][x] !== '.') { y0 = y; break; } if (y0 < 0) continue;
      const nx = Math.abs(x - scx) / rx, th = Math.round((nx < 0.9 ? 3.2 : 1) + rnd(x, 0, 23) * 2.2 + Math.sin(x * 0.9) * 1.4);
      for (let k = 0; k <= th; k++) if (S.a[y0 + k][x] !== '.' && S.a[y0 + k][x] !== 'a' && S.a[y0 + k][x] !== 'T' && S.a[y0 + k][x] !== 'V') S.a[y0 + k][x] = k === th ? 'f' : 'F'; }
    put(S, [[18, 33 + by, 'F'], [17, 34 + by, 'Ff'], [61, 27 + by, 'Ff'], [44, 44 + by, 'f'], [36, 40 + by, 'F']]);
  }
  stamp(c, S, warm ? 'a' : '0');
  void SH;

  // ---------------- the First Bell, grown into the crown of the shell
  const tilt = bell.tilt || 0, bg = shear(bellPart({ glow: bell.glow ?? 1, lit: warm, cold: bell.cold }), y => tilt * (31 - y) / 26);
  c.put(bg, 24, by - 2);
  // collar of shell that has grown up around the lip
  for (let x = 27; x <= 53; x++) { const k = Math.sqrt(Math.max(0, 1 - ((x - 40) / 13.6) ** 2)), y = 27 + by + Math.round(k * 2.6), gap = x % 5 === 2;
    c.set(x, y - 1, warm ? 'a' : '0'); c.set(x, y, gap ? SH[0] : SH[2]); c.set(x, y + 1, gap ? SH[0] : SH[1]); c.set(x, y + 2, warm ? 'a' : '0'); }
  if (frost) put(c, [[28, 27 + by, 'F'], [31, 28 + by, 'FF'], [44, 30 + by, 'F'], [50, 28 + by, 'FF'], [37, 30 + by, 'f']]);

  // ---------------- neck and head
  const hx = 40 + hdx, hy = 55 + by + hdy;
  if (hdy < -1) { const N = new Cv(W, H), nm = M(W, H); mrect(nm, hx - 6, hy, 13, 54 + by - hy + 2); shade(N, nm, SKIN); for (let y = hy + 5; y < 55 + by; y += 3) for (let x = hx - 4; x <= hx + 4; x++) N.set(x, y, 'c'); stamp(c, N, 'k'); }
  const hm = M(W, H); mell(hm, hx, hy, 10.4 + puff, 7.2 + puff * 0.4); mdisc(hm, hx, hy + 5.6, 3.7);
  const Hd = new Cv(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hm[y][x]) { const d = (x - hx) / 10 * 0.5 + (y - hy) / 8 * 0.85; Hd.set(x, y, d < -0.3 ? 'J' : d > 0.6 ? 'c' : 'H'); }
  put(Hd, [[hx - 2, hy - 6, 'cc.c'], [hx - 1, hy - 4, 'c'], [hx - 8, hy + 3, 'c'], [hx + 7, hy + 2, 'c'], [hx + 8, hy, 'c']]);          // old scales on the crown
  if (frost) rime(Hd, (x, y) => Math.abs(x - hx) < 9 && rnd(x, y, 29) < 0.9);
  stamp(c, Hd, 'k');
  const ey = hy - 2;
  const eye = (ex, sgn) => {      // ex = left column of a 3-wide eye; sgn -1 = the eye on the sprite's left
    if (eyes === 'glow') put(c, [[ex, ey - 1, 'kkk'], [ex - 1, ey, sgn < 0 ? 'kF6kk' : 'kk6Fk'], [ex - 1, ey + 1, sgn < 0 ? 'kfF6k' : 'k6Ffk'], [ex, ey + 2, 'kkk'], [sgn < 0 ? ex - 1 : ex + 3, ey - 1, 'k']]);
    if (eyes === 'open') put(c, [[ex, ey - 1, 'kkk'], [ex - 1, ey, 'k600k'], [ex - 1, ey + 1, 'k000k'], [ex, ey + 2, 'kkk']]);
    if (eyes === 'shut') put(c, [[ex - 1, ey + 1, 'kkkkk'], [sgn < 0 ? ex - 1 : ex + 3, ey, 'k']]);
    if (eyes === 'happy') put(c, [[ex, ey, 'kkk'], [ex - 1, ey + 1, 'k...k']]);
    if (eyes === 'wince') put(c, sgn < 0 ? [[ex, ey - 1, 'k'], [ex + 1, ey, 'kk'], [ex, ey + 1, 'k']] : [[ex + 2, ey - 1, 'k'], [ex, ey, 'kk'], [ex + 2, ey + 1, 'k']]);
  };
  eye(hx - 7, -1); eye(hx + 4, 1);
  put(c, [[hx - 2, hy + 2, 'c'], [hx + 1, hy + 2, 'c']]);                                                              // nostrils
  if (mouth === 'shut') put(c, [[hx - 6, hy + 6, 'k'], [hx - 5, hy + 5, 'kkkkkkkkkk'], [hx + 5, hy + 6, 'k']]);
  if (mouth === 'smile') put(c, [[hx - 6, hy + 4, 'k'], [hx - 5, hy + 5, 'k'], [hx - 4, hy + 6, 'kkkkkkkk'], [hx + 4, hy + 5, 'k'], [hx + 5, hy + 4, 'k'], [hx - 9, hy + 2, 'pp'], [hx + 7, hy + 2, 'pp']]);
  if (mouth === 'open') { ell(c, hx, hy + 6, 3.4, 1.7, '0'); put(c, [[hx - 1, hy + 7, 'mm']]); }
  if (mouth === 'wide') { ell(c, hx, hy + 5.5, 5.4, 3.3, 'k'); ell(c, hx, hy + 5.6, 4.2, 2.2, 'u'); put(c, [[hx - 2, hy + 4, 'fFFf'], [hx - 3, hy + 5, 'fF66Ff'], [hx - 2, hy + 6, 'fFFf']]); }

  // ---------------- effects
  if (fx.gather) put(c, [[22, 6, 'Y'], [58, 4, 'Y'], [26, 12, 'L'], [55, 13, 'L'], [30, 2, 'Y'], [51, 1, 'L'], [19, 14, 'o'], [61, 10, 'o']]);
  if (fx.rings) for (const s of [-1, 1]) for (const [r, col] of [[13, 'L'], [17, 'Y'], [21, fx.rings > 1 ? 'Y' : '.']]) for (let a = -0.7; a <= 0.7; a += 0.06) {
    const x = Math.round(40 + tilt * 0.4 + s * Math.cos(a) * r), y = Math.round(15 + by + Math.sin(a) * r * 0.95); if (c.get(x, y) === '.') c.set(x, y, col); }
  if (fx.wisps) put(c, [[hx - 9, hy + 1, 'F'], [hx - 11, hy - 1, 'Ff'], [hx - 12, hy - 3, 'F'], [hx + 9, hy + 1, 'F'], [hx + 10, hy - 1, 'fF'], [hx + 12, hy - 3, 'F'], [hx - 3, hy + 9, 'f'], [hx + 3, hy + 10, 'f'], [hx, hy - 10, 'F']]);
  if (fx.breath) { const my = hy + 8, f = fx.breath - 1;
    for (const [dx, dy, r] of [[0, 2, 3.2], [-4 - f, 5, 2.6], [4 + f, 5, 2.8], [-1 + f, 7, 3.0], [-8, 8, 1.8 + f], [8, 8, 2.0 - f * 0.4]]) { const pm = M(W, H); mdisc(pm, hx + dx, my + dy, r); const PL = new Cv(W, H); shade(PL, pm, ['f', 'F', '6']); stamp(c, PL, 'B'); }
    put(c, [[hx - 12 + f, my + 3, 'f'], [hx + 12 - f, my + 2, 'F'], [hx - 13, my + 6, 'F'], [hx + 13, my + 6, 'f']]); }
  if (fx.impact) { const ix = 40 + 35, iy = 64;
    for (let i = 0; i < 7; i++) { const ang = -Math.PI + i * Math.PI / 6 + 0.1; for (let k = 6; k <= 9 + (i % 2) * 2; k++) c.set(ix + Math.cos(ang) * k * 0.9 - 3, iy + Math.sin(ang) * k * 0.75 - 1, k < 8 ? '6' : 'F'); }
    put(c, [[ix - 16, iy + 4, 'fF.Ff..F6F.Ff.FF.f'], [ix - 13, iy + 6, 'F..f6F.f.F..f']]); }
  if (fx.dust) put(c, [[4, 66, 'f.F'], [70, 67, 'F.f'], [10, 68, 'f'], [66, 69, 'f']]);
  if (fx.burst) { for (let i = 0; i < 12; i++) { const a = -Math.PI + (i + 0.5) * Math.PI / 12 * 1.0 * 1 - 0, ang = Math.PI + (i + 0.5) * Math.PI / 12; const len = 5 + (i % 3) * 2.5;
      const bx = scx + Math.cos(ang) * (rx + 1), byy = scy + Math.sin(ang) * (ry + 1); const sm = M(W, H);
      mline(sm, bx, byy, bx + Math.cos(ang) * len, byy + Math.sin(ang) * len, t => 1.6 * (1 - t) + 0.2); const SL = new Cv(W, H); shade(SL, sm, ['B', 'f', 'F']); stamp(c, SL, 'u'); }
    put(c, [[6, 20, '6'], [72, 14, '6'], [14, 6, 'F'], [66, 4, 'F'], [2, 40, 'f'], [77, 38, 'f']]); }
  if (fx.sparks) put(c, fx.sparks > 1 ? [[24, 5, 'L'], [57, 9, 'Y'], [33, 0, 'Y'], [49, 1, 'L'], [20, 15, 'Y'], [61, 17, 'L'], [40, 0, '6']] : [[22, 9, 'Y'], [58, 5, 'L'], [30, 1, 'L'], [52, 3, 'Y'], [18, 18, 'L'], [63, 13, 'Y']]);
  if (fx.z) put(c, [[52, 44, 'L'], [55, 42, 'Y']]);
  return c.grid();
}

const F = fathom;
export const BOSS = {
  old_fathom: prop(W, H, 40, 66, null, {
    idle: anim(520, [F({ bell: { glow: 1 } }), F({ bob: 1, bell: { glow: 2 } })]),
    move: anim(200, [F({ fl: 'fwd', fr: 'back' }), F({ bob: 1, bell: { glow: 2 } }), F({ fl: 'back', fr: 'fwd' }), F({ bob: 1, bell: { glow: 2 } })]),
    tell1: anim(150, [F({ bell: { tilt: -4, glow: 3 }, head: { eyes: 'shut', dy: 1 }, fx: { gather: 1 } }), F({ bell: { tilt: -5, glow: 4 }, head: { eyes: 'shut', dy: 1 }, fx: { gather: 1 }, bob: 1 })]),
    atk1: anim(140, [F({ bell: { tilt: 5, glow: 4 }, fx: { rings: 1 } }), F({ bell: { tilt: -3, glow: 3 }, fx: { rings: 2 }, bob: 1 })]),
    tell2: anim(150, [F({ head: { dy: -6, eyes: 'shut', puff: 1 }, fx: { wisps: 1 } }), F({ head: { dy: -7, eyes: 'shut', puff: 2 }, fx: { wisps: 1 }, bob: 1 })]),
    atk2: anim(110, [F({ head: { dy: 2, mouth: 'wide' }, fx: { breath: 1 }, bob: 1 }), F({ head: { dy: 2, mouth: 'wide' }, fx: { breath: 2 }, bob: 1 })]),
    tell3: anim(150, [F({ fr: 'up', head: { dx: -1 } }), F({ fr: 'up', head: { dx: -1 }, bob: 1 })]),
    atk3: anim(120, [F({ fr: 'slam', bob: 2, fx: { impact: 1 } }), F({ fr: 'slam', bob: 1, fx: { dust: 1 } })], { loop: false }),
    hurt: still(F({ bob: -1, head: { dy: -2, dx: 1, eyes: 'wince', mouth: 'open' }, bell: { glow: 0 } })),
    phase: anim(260, [F({ bob: 3, head: { dy: -4, eyes: 'shut' }, bell: { glow: 0 }, fl: 'back', fr: 'back' }), F({ bob: -1, bell: { glow: 4, cold: true }, fx: { burst: 1 }, head: { mouth: 'open' } })]),
    dead: anim(600, [F({ frost: false, warm: true, bob: 2, fl: 'limp', fr: 'limp', head: { eyes: 'happy', mouth: 'smile', dy: 1 }, bell: { glow: 2 }, fx: { sparks: 1 } }),
      F({ frost: false, warm: true, bob: 2, fl: 'limp', fr: 'limp', head: { eyes: 'happy', mouth: 'smile', dy: 1 }, bell: { glow: 3 }, fx: { sparks: 2 } })]),
  }),
};
